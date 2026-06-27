import { useEffect, useState } from 'react';
import { Key, Plus, Trash2, EyeOff, Copy, ShieldCheck, Activity, ToggleLeft, ToggleRight, BookOpen, Code2 } from 'lucide-react';
import { apiKeysApi, ApiKey, ApiKeyCreated } from '../api/apiKeys';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { timeAgo, formatDate } from '../utils/format';

const ALL_SCOPES = [
  { value: 'customers:read', label: 'Read Customers' },
  { value: 'customers:write', label: 'Write Customers' },
  { value: 'pipeline:read', label: 'Read Pipeline' },
  { value: 'pipeline:write', label: 'Write Pipeline' },
  { value: 'tickets:read', label: 'Read Tickets' },
  { value: 'tickets:write', label: 'Write Tickets' },
  { value: 'reports:read', label: 'Read Reports' },
];

const ENDPOINTS = [
  { method: 'GET', path: '/api/customers', scope: 'customers:read', desc: 'List all customers' },
  { method: 'POST', path: '/api/customers', scope: 'customers:write', desc: 'Create a customer' },
  { method: 'GET', path: '/api/pipeline', scope: 'pipeline:read', desc: 'List pipeline leads' },
  { method: 'GET', path: '/api/tickets', scope: 'tickets:read', desc: 'List support tickets' },
  { method: 'GET', path: '/api/reports/summary', scope: 'reports:read', desc: 'Get report summary' },
];

const METHOD_COLOR: Record<string, string> = {
  GET: 'bg-cyan/15 text-cyan',
  POST: 'bg-success/15 text-success',
  PATCH: 'bg-warning/15 text-warning',
  DELETE: 'bg-danger/15 text-danger',
};

export default function ApiMarketplace() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, totalRequests: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newKeyResult, setNewKeyResult] = useState<ApiKeyCreated | null>(null);
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<string[]>(['customers:read', 'pipeline:read', 'tickets:read']);
  const [saving, setSaving] = useState(false);

  const load = () =>
    apiKeysApi.stats().then(s => { setStats(s); setKeys(s.keys); }).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const toggleScope = (s: string) => setScopes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Name is required');
    if (scopes.length === 0) return toast.error('Select at least one scope');
    setSaving(true);
    try {
      const result = await apiKeysApi.create({ name, scopes });
      setNewKeyResult(result);
      setKeys(prev => [result.record, ...prev]);
      setStats(prev => ({ ...prev, total: prev.total + 1, active: prev.active + 1 }));
      setShowCreate(false);
      setName('');
      setScopes(['customers:read', 'pipeline:read', 'tickets:read']);
    } catch { toast.error('Failed to create API key'); }
    finally { setSaving(false); }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm('Revoke this API key? This cannot be undone.')) return;
    await apiKeysApi.revoke(id);
    setKeys(prev => prev.map(k => k.id === id ? { ...k, isActive: false } : k));
    toast.success('API key revoked');
  };

  const handleDelete = async (id: string) => {
    await apiKeysApi.remove(id);
    setKeys(prev => prev.filter(k => k.id !== id));
    toast.success('API key deleted');
  };

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="API Marketplace"
        subtitle="Manage API keys and explore endpoints"
        
        action={
          <Button icon={<Plus size={16} />} onClick={() => setShowCreate(true)}>
            New API Key
          </Button>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Keys', value: stats.total, icon: Key, color: 'text-violet' },
          { label: 'Active Keys', value: stats.active, icon: ShieldCheck, color: 'text-success' },
          { label: 'Total Requests', value: stats.totalRequests.toLocaleString(), icon: Activity, color: 'text-cyan' },
        ].map(s => (
          <Card key={s.label} className="!p-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-[var(--surface-2)] flex items-center justify-center ${s.color}`}>
              <s.icon size={18} />
            </div>
            <div>
              <p className="text-2xl font-display font-bold text-[var(--text-primary)]">{s.value}</p>
              <p className="text-xs text-[var(--text-muted)]">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Keys List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Key size={16} className="text-violet" /> Your API Keys
          </h2>
          {keys.length === 0 ? (
            <EmptyState icon={<Key size={32} />} title="No API keys" description="Create your first API key to start integrating" />
          ) : (
            keys.map(key => (
              <Card key={key.id} className={`!p-4 ${!key.isActive ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm text-[var(--text-primary)]">{key.name}</p>
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${key.isActive ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
                        {key.isActive ? 'Active' : 'Revoked'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <code className="text-xs font-mono text-[var(--text-muted)] bg-[var(--surface-2)] px-2 py-0.5 rounded">
                        {key.keyPrefix}•••••••••••••
                      </code>
                      <EyeOff size={11} className="text-[var(--text-muted)]" />
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {key.scopes.map(s => (
                        <span key={s} className="px-1.5 py-0.5 rounded text-[10px] bg-violet/10 text-violet font-mono">{s}</span>
                      ))}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-2">
                      {key.requestCount} requests · {key.lastUsedAt ? `Last used ${timeAgo(key.lastUsedAt)}` : 'Never used'} · Created {formatDate(key.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-1.5 shrink-0 ml-2">
                    {key.isActive && (
                      <button
                        onClick={() => handleRevoke(key.id)}
                        title="Revoke"
                        className="p-1.5 rounded-lg text-warning/70 hover:text-warning hover:bg-warning/10 transition-colors"
                      >
                        <ToggleRight size={15} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(key.id)}
                      title="Delete"
                      className="p-1.5 rounded-lg text-danger/70 hover:text-danger hover:bg-danger/10 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* API Docs */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen size={16} className="text-cyan" /> Available Endpoints
          </h2>
          <Card className="!p-0 overflow-hidden">
            <div className="p-4 border-b border-[var(--border)] bg-[var(--surface-2)]">
              <p className="text-xs font-mono text-[var(--text-muted)]">Base URL: <span className="text-[var(--text-primary)]">http://localhost:3000</span></p>
              <p className="text-xs font-mono text-[var(--text-muted)] mt-1">Authorization: <span className="text-violet">Bearer fc_live_...</span></p>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {ENDPOINTS.map(ep => (
                <div key={ep.path + ep.method} className="p-4 hover:bg-[var(--surface-2)] transition-colors">
                  <div className="flex items-start gap-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono shrink-0 ${METHOD_COLOR[ep.method]}`}>
                      {ep.method}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <code className="text-xs font-mono text-[var(--text-primary)]">{ep.path}</code>
                        <button onClick={() => copy(`curl -H "Authorization: Bearer YOUR_KEY" http://localhost:3000${ep.path}`)} className="text-[var(--text-muted)] hover:text-violet">
                          <Copy size={11} />
                        </button>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{ep.desc}</p>
                      <span className="text-[10px] font-mono text-violet/70 mt-1 inline-block">requires: {ep.scope}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick code snippet */}
          <Card className="!p-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface-2)]">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Example Request</span>
              <button onClick={() => copy(`curl -H "Authorization: Bearer fc_live_YOUR_KEY" \\\n  http://localhost:3000/api/customers`)} className="text-[var(--text-muted)] hover:text-violet">
                <Copy size={13} />
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-cyan overflow-x-auto leading-relaxed">{`curl -H "Authorization: Bearer fc_live_YOUR_KEY" \\
  http://localhost:3000/api/customers`}</pre>
          </Card>
        </div>
      </div>

      {/* Create Key Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create API Key" subtitle="Keys are shown once — save them securely">
        <div className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5 block">Key Name</label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Production App, Zapier Integration" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 block">Permissions (Scopes)</label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_SCOPES.map(s => (
                <button
                  key={s.value}
                  onClick={() => toggleScope(s.value)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-sm transition-all ${scopes.includes(s.value) ? 'border-violet bg-violet/10 text-[var(--text-primary)]' : 'border-[var(--border)] text-[var(--text-muted)] hover:border-violet/30'}`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${scopes.includes(s.value) ? 'bg-violet border-violet' : 'border-[var(--border)]'}`}>
                    {scopes.includes(s.value) && <svg width="10" height="8" viewBox="0 0 10 8"><path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>}
                  </div>
                  <span className="text-xs">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" className="flex-1" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button className="flex-1" isLoading={saving} onClick={handleCreate}>Generate Key</Button>
          </div>
        </div>
      </Modal>

      {/* New Key Display Modal */}
      <Modal isOpen={!!newKeyResult} onClose={() => setNewKeyResult(null)} title="🔑 Save Your API Key" subtitle="This is the only time you'll see this key">
        {newKeyResult && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-warning/10 border border-warning/30">
              <p className="text-sm font-medium text-warning mb-1">⚠️ Copy this now — it won't be shown again</p>
              <p className="text-xs text-[var(--text-muted)]">Store it in a password manager or secrets vault.</p>
            </div>
            <div className="relative">
              <code className="block w-full p-3 rounded-xl bg-[var(--surface-2)] text-xs font-mono text-[var(--text-primary)] break-all pr-10">
                {newKeyResult.key}
              </code>
              <button
                onClick={() => copy(newKeyResult.key)}
                className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-violet transition-colors"
              >
                <Copy size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {newKeyResult.record.scopes.map(s => (
                <span key={s} className="px-2 py-0.5 rounded text-xs bg-violet/10 text-violet font-mono">{s}</span>
              ))}
            </div>
            <Button className="w-full" onClick={() => { copy(newKeyResult.key); setNewKeyResult(null); }}>
              <Copy size={15} /> Copy & Close
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
