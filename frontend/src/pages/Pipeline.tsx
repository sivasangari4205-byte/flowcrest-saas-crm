import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { Plus, IndianRupee, MessageSquare, Send, Trash2, GitBranch } from 'lucide-react';
import { pipelineApi } from '../api/pipeline';
import { customersApi } from '../api/customers';
import { usersApi } from '../api/users';
import { Lead, LeadStage, Customer, User, Priority } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';
import { PriorityBadge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, timeAgo } from '../utils/format';

const COLUMNS: { stage: LeadStage; label: string; accent: string }[] = [
  { stage: 'new_lead', label: 'New Lead', accent: '#22D3EE' },
  { stage: 'contacted', label: 'Contacted', accent: '#8B5CF6' },
  { stage: 'proposal_sent', label: 'Proposal Sent', accent: '#EC4899' },
  { stage: 'negotiation', label: 'Negotiation', accent: '#FBBF24' },
  { stage: 'won', label: 'Won', accent: '#34D399' },
  { stage: 'lost', label: 'Lost', accent: '#FB7185' },
];

const emptyForm = {
  title: '',
  customerId: '',
  value: '',
  priority: 'medium' as Priority,
  assignedToId: '',
  stage: 'new_lead' as LeadStage,
};

export default function Pipeline() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [activeLead, setActiveLead] = useState<Lead | null>(null);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      pipelineApi.list(),
      customersApi.list(),
      user?.role === 'admin' ? usersApi.list() : Promise.resolve([]),
    ])
      .then(([l, c, e]) => {
        setLeads(l);
        setCustomers(c);
        setEmployees(e.filter((u) => u.role === 'sales'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const columns = useMemo(() => {
    const map: Record<string, Lead[]> = {};
    COLUMNS.forEach((c) => (map[c.stage] = []));
    leads.forEach((l) => map[l.stage]?.push(l));
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.position - b.position));
    return map;
  }, [leads]);

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStage = destination.droppableId as LeadStage;
    // optimistic update
    setLeads((prev) => prev.map((l) => (l.id === draggableId ? { ...l, stage: newStage, position: destination.index } : l)));

    try {
      await pipelineApi.move(draggableId, newStage, destination.index);
      if (newStage === 'won') toast.success('🎉 Deal marked as Won!');
      load();
    } catch {
      toast.error('Could not move lead');
      load();
    }
  };

  const openCreate = () => {
    setForm(emptyForm);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await pipelineApi.create({
        title: form.title,
        customerId: form.customerId,
        value: Number(form.value) || 0,
        priority: form.priority,
        assignedToId: form.assignedToId || undefined,
        stage: form.stage,
      });
      toast.success('Lead added to pipeline');
      setModalOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not create lead');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async () => {
    if (!activeLead || !noteText.trim()) return;
    setAddingNote(true);
    try {
      await pipelineApi.addNote(activeLead.id, noteText.trim());
      setNoteText('');
      const updated = await pipelineApi.list();
      setLeads(updated);
      setActiveLead(updated.find((l) => l.id === activeLead.id) || null);
    } catch {
      toast.error('Could not add note');
    } finally {
      setAddingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await pipelineApi.remove(deleteTarget.id);
      toast.success('Lead removed');
      setDeleteTarget(null);
      setActiveLead(null);
      load();
    } catch {
      toast.error('Could not remove lead');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title="Pipeline"
        subtitle="Drag and drop leads through your sales stages"
        action={
          <Button icon={<Plus size={16} />} onClick={openCreate}>
            Add Lead
          </Button>
        }
      />

      {leads.length === 0 ? (
        <EmptyState
          icon={<GitBranch size={28} />}
          title="No leads yet"
          description="Add your first lead to start tracking it through the pipeline."
          action={
            <Button icon={<Plus size={16} />} onClick={openCreate}>
              Add Lead
            </Button>
          }
        />
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((col) => (
              <div key={col.stage} className="w-[280px] shrink-0">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="w-2 h-2 rounded-full" style={{ background: col.accent }} />
                  <h3 className="font-display font-semibold text-sm text-[var(--text-primary)]">{col.label}</h3>
                  <span className="text-xs text-[var(--text-muted)] bg-[var(--surface-2)] rounded-full px-2 py-0.5 ml-auto">
                    {columns[col.stage]?.length || 0}
                  </span>
                </div>
                <Droppable droppableId={col.stage}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`space-y-2.5 min-h-[120px] rounded-xl2 p-1.5 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-violet/5' : ''
                      }`}
                    >
                      {columns[col.stage]?.map((lead, index) => (
                        <Draggable draggableId={lead.id} index={index} key={lead.id}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => setActiveLead(lead)}
                              className={`cursor-pointer bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3.5 animate-fade-up ${
                                dragSnapshot.isDragging ? 'shadow-glow rotate-1' : 'hover:border-violet/40'
                              } transition-shadow`}
                              style={{ ...dragProvided.draggableProps.style }}
                            >
                              <p className="text-sm font-medium text-[var(--text-primary)] leading-snug mb-1.5">
                                {lead.title}
                              </p>
                              <p className="text-xs text-[var(--text-muted)] mb-2.5">{lead.customer?.name}</p>
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-semibold text-violet flex items-center gap-0.5">
                                  <IndianRupee size={11} />
                                  {lead.value.toLocaleString('en-IN')}
                                </span>
                                <PriorityBadge priority={lead.priority} />
                              </div>
                              <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-[var(--border)]">
                                {lead.assignedTo ? (
                                  <Avatar name={lead.assignedTo.name} size={20} />
                                ) : (
                                  <span className="text-xs text-[var(--text-muted)]">Unassigned</span>
                                )}
                                {!!lead.notesList?.length && (
                                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                                    <MessageSquare size={11} /> {lead.notesList.length}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      {/* Create lead modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Lead" maxWidth="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Lead Title"
            required
            placeholder="e.g. Ravi Kumar — Bulk Order Enquiry"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Select
            label="Customer"
            required
            value={form.customerId}
            onChange={(e) => setForm({ ...form, customerId: e.target.value })}
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.company ? `— ${c.company}` : ''}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Deal Value (₹)"
              type="number"
              min={0}
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
            />
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Stage"
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as LeadStage })}
            >
              {COLUMNS.map((c) => (
                <option key={c.stage} value={c.stage}>
                  {c.label}
                </option>
              ))}
            </Select>
            {user?.role === 'admin' && (
              <Select
                label="Assign To"
                value={form.assignedToId}
                onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </Select>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Add Lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lead detail / notes modal */}
      <Modal
        isOpen={!!activeLead}
        onClose={() => setActiveLead(null)}
        title={activeLead?.title || ''}
        subtitle={activeLead?.customer?.name}
        maxWidth="max-w-lg"
      >
        {activeLead && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-sm font-semibold text-violet flex items-center gap-0.5">
                <IndianRupee size={13} />
                {activeLead.value.toLocaleString('en-IN')}
              </span>
              <PriorityBadge priority={activeLead.priority} />
              {activeLead.assignedTo && (
                <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                  <Avatar name={activeLead.assignedTo.name} size={20} />
                  {activeLead.assignedTo.name}
                </div>
              )}
              <button
                onClick={() => setDeleteTarget(activeLead)}
                className="ml-auto p-1.5 rounded-lg text-[var(--text-muted)] hover:text-danger hover:bg-danger/10 transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-2">
                Notes
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
                {!activeLead.notesList?.length ? (
                  <p className="text-sm text-[var(--text-muted)] italic">No notes yet.</p>
                ) : (
                  activeLead.notesList.map((n) => (
                    <div key={n.id} className="bg-[var(--surface-2)] rounded-xl p-3">
                      <p className="text-sm text-[var(--text-primary)]">{n.content}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        {n.authorName} · {timeAgo(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a note... e.g. Demo given, awaiting response"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                />
                <Button onClick={handleAddNote} isLoading={addingNote} icon={<Send size={14} />} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove Lead"
        message={`Remove "${deleteTarget?.title}" from the pipeline? This cannot be undone.`}
        isLoading={deleting}
      />
    </div>
  );
}
