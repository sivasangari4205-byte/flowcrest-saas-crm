import { useEffect, useState } from 'react';
import { GitMerge, Plus, Play, Pause, Trash2, ChevronRight, Zap, Mail, Activity, Webhook, Clock, CheckCircle, XCircle, SkipForward } from 'lucide-react';
import { workflowsApi, Workflow, WorkflowTrigger, WorkflowActionType, WorkflowExecution } from '../api/workflows';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { timeAgo } from '../utils/format';

const TRIGGERS: { value: WorkflowTrigger; label: string; description: string }[] = [
  { value: 'customer_created', label: 'Customer Created', description: 'When a new customer is added' },
  { value: 'customer_status_changed', label: 'Customer Status Changed', description: 'When a customer status updates' },
  { value: 'lead_stage_changed', label: 'Lead Stage Changed', description: 'When a pipeline lead moves' },
  { value: 'lead_won', label: 'Lead Won', description: 'When a deal is marked as won' },
  { value: 'ticket_created', label: 'Ticket Created', description: 'When a support ticket is opened' },
  { value: 'ticket_closed', label: 'Ticket Closed', description: 'When a support ticket is closed' },
];

const ACTION_ICONS: Record<WorkflowActionType, typeof Mail> = {
  send_email: Mail,
  create_activity: Activity,
  assign_user: Zap,
  webhook: Webhook,
};

const ACTION_LABELS: Record<WorkflowActionType, string> = {
  send_email: 'Send Email',
  create_activity: 'Log Activity',
  assign_user: 'Assign User',
  webhook: 'Send Webhook',
};

const STATUS_ICON = { success: CheckCircle, failed: XCircle, skipped: SkipForward };
const STATUS_COLOR = { success: 'text-success', failed: 'text-danger', skipped: 'text-[var(--text-muted)]' };

export default function Workflows() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<Workflow | null>(null);
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [trigger, setTrigger] = useState<WorkflowTrigger>('customer_created');
  const [actions, setActions] = useState<{ type: WorkflowActionType; config: Record<string, string> }[]>([
    { type: 'send_email', config: { to: '', subject: 'Notification from Flowcrest', body: 'Hello {{name}},' } }
  ]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    workflowsApi.list().then(setWorkflows).finally(() => setLoading(false));
  }, []);

  const openDetail = async (w: Workflow) => {
    setSelected(w);
    const execs = await workflowsApi.getExecutions(w.id);
    setExecutions(execs);
  };

  const handleToggle = async (w: Workflow) => {
    const updated = await workflowsApi.toggle(w.id);
    setWorkflows(prev => prev.map(x => x.id === updated.id ? updated : x));
    if (selected?.id === updated.id) setSelected(updated);
    toast.success(updated.isActive ? 'Workflow activated' : 'Workflow paused');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this workflow?')) return;
    await workflowsApi.remove(id);
    setWorkflows(prev => prev.filter(w => w.id !== id));
    if (selected?.id === id) setSelected(null);
    toast.success('Workflow deleted');
  };

  const resetForm = () => { setName(''); setDescription(''); setTrigger('customer_created'); setActions([{ type: 'send_email', config: { to: '', subject: '', body: '' } }]); };

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Name is required');
    if (actions.length === 0) return toast.error('Add at least one action');
    setSaving(true);
    try {
      const w = await workflowsApi.create({ name, description, trigger, conditions: [], actions });
      setWorkflows(prev => [w, ...prev]);
      setShowCreate(false);
      resetForm();
      toast.success('Workflow created');
    } catch { toast.error('Failed to create workflow'); }
    finally { setSaving(false); }
  };

  const addAction = () => setActions(prev => [...prev, { type: 'send_email', config: { to: '', subject: '', body: '' } }]);
  const removeAction = (i: number) => setActions(prev => prev.filter((_, idx) => idx !== i));
  const updateAction = (i: number, field: string, value: string) => setActions(prev =>
    prev.map((a, idx) => idx === i ? { ...a, config: { ...a.config, [field]: value } } : a)
  );
  const updateActionType = (i: number, type: WorkflowActionType) => setActions(prev =>
    prev.map((a, idx) => idx === i ? { ...a, type, config: type === 'send_email' ? { to: '', subject: '', body: '' } : type === 'webhook' ? { url: '' } : {} } : a)
  );

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workflow Builder"
        subtitle="Automate actions based on CRM events"
        
        action={
          <Button icon={<Plus size={16} />} onClick={() => setShowCreate(true)}>
            New Workflow
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 space-y-3">
          {workflows.length === 0 ? (
            <EmptyState icon={<GitMerge size={32} />} title="No workflows yet" description="Create your first automation to get started" />
          ) : (
            workflows.map(w => (
              <Card
                key={w.id}
                className={`cursor-pointer transition-all !p-4 ${selected?.id === w.id ? 'ring-2 ring-violet' : 'hover:border-violet/30'}`}
                onClick={() => openDetail(w)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${w.isActive ? 'bg-success' : 'bg-[var(--text-muted)]'}`} />
                      <p className="font-medium text-sm text-[var(--text-primary)] truncate">{w.name}</p>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1 ml-4">
                      {TRIGGERS.find(t => t.value === w.trigger)?.label} · {w.runCount} runs
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {!selected ? (
            <Card className="flex items-center justify-center h-64">
              <div className="text-center">
                <GitMerge size={40} className="text-[var(--text-muted)] mx-auto mb-3" />
                <p className="text-[var(--text-muted)] text-sm">Select a workflow to view details</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <Card>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display font-semibold text-[var(--text-primary)]">{selected.name}</h3>
                    {selected.description && <p className="text-sm text-[var(--text-muted)] mt-1">{selected.description}</p>}
                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-violet/15 text-violet font-medium">
                        ⚡ {TRIGGERS.find(t => t.value === selected.trigger)?.label}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">{selected.runCount} total runs</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${selected.isActive ? 'bg-success/15 text-success' : 'bg-[var(--surface-2)] text-[var(--text-muted)]'}`}>
                        {selected.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="secondary" size="sm" icon={selected.isActive ? <Pause size={14} /> : <Play size={14} />} onClick={() => handleToggle(selected)}>
                      {selected.isActive ? 'Pause' : 'Activate'}
                    </Button>
                    <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => handleDelete(selected.id)} />
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5">
                  <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Actions ({selected.actions.length})</p>
                  <div className="space-y-2">
                    {selected.actions.map((action, i) => {
                      const Icon = ACTION_ICONS[action.type as WorkflowActionType] || Zap;
                      return (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-2)]">
                          <div className="w-8 h-8 rounded-lg bg-violet/15 flex items-center justify-center shrink-0">
                            <Icon size={15} className="text-violet" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--text-primary)]">{ACTION_LABELS[action.type as WorkflowActionType]}</p>
                            {action.config?.to && <p className="text-xs text-[var(--text-muted)] truncate">To: {action.config.to}</p>}
                            {action.config?.url && <p className="text-xs text-[var(--text-muted)] truncate">{action.config.url}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>

              {/* Execution History */}
              <Card>
                <p className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <Clock size={15} className="text-[var(--text-muted)]" /> Execution History
                </p>
                {executions.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)] py-4 text-center">No executions yet</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {executions.map(exec => {
                      const Icon = STATUS_ICON[exec.status as keyof typeof STATUS_ICON] || CheckCircle;
                      return (
                        <div key={exec.id} className="flex items-center gap-3 py-2 border-b border-[var(--border)] last:border-0">
                          <Icon size={15} className={STATUS_COLOR[exec.status as keyof typeof STATUS_COLOR]} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs capitalize font-medium text-[var(--text-secondary)]">{exec.status}</p>
                            {exec.resultLog && <p className="text-xs text-[var(--text-muted)] truncate">{exec.resultLog}</p>}
                          </div>
                          <span className="text-xs text-[var(--text-muted)] shrink-0">{timeAgo(exec.createdAt)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => { setShowCreate(false); resetForm(); }} title="Create Workflow" subtitle="Define trigger and actions" maxWidth="max-w-2xl">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5 block">Name</label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Welcome email on signup" />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5 block">Description (optional)</label>
              <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="What does this workflow do?" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">⚡ Trigger Event</label>
            <div className="grid grid-cols-2 gap-2">
              {TRIGGERS.map(t => (
                <button
                  key={t.value}
                  onClick={() => setTrigger(t.value)}
                  className={`text-left p-3 rounded-xl border text-sm transition-all ${trigger === t.value ? 'border-violet bg-violet/10 text-[var(--text-primary)]' : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-violet/30'}`}
                >
                  <p className="font-medium">{t.label}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Actions</label>
              <button onClick={addAction} className="text-xs text-violet hover:underline flex items-center gap-1">
                <Plus size={12} /> Add Action
              </button>
            </div>
            <div className="space-y-3">
              {actions.map((action, i) => (
                <div key={i} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] space-y-3">
                  <div className="flex items-center justify-between">
                    <select
                      value={action.type}
                      onChange={e => updateActionType(i, e.target.value as WorkflowActionType)}
                      className="text-sm bg-transparent text-[var(--text-primary)] font-medium border-none outline-none"
                    >
                      {Object.entries(ACTION_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    {actions.length > 1 && (
                      <button onClick={() => removeAction(i)} className="text-danger/70 hover:text-danger">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  {action.type === 'send_email' && (
                    <>
                      <Input placeholder="To (email or {{email}})" value={action.config.to || ''} onChange={e => updateAction(i, 'to', e.target.value)} />
                      <Input placeholder="Subject" value={action.config.subject || ''} onChange={e => updateAction(i, 'subject', e.target.value)} />
                      <Input placeholder="Body (use {{name}}, {{email}}, {{status}})" value={action.config.body || ''} onChange={e => updateAction(i, 'body', e.target.value)} />
                    </>
                  )}
                  {action.type === 'webhook' && (
                    <Input placeholder="Webhook URL (https://...)" value={action.config.url || ''} onChange={e => updateAction(i, 'url', e.target.value)} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => { setShowCreate(false); resetForm(); }}>Cancel</Button>
            <Button className="flex-1" isLoading={saving} onClick={handleCreate}>Create Workflow</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
