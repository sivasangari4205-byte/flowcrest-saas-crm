import { useEffect, useState } from 'react';
import { Building2, Plus, Search, MoreVertical, Eye, PauseCircle, PlayCircle, Trash2, Edit2, X, Check } from 'lucide-react';
import { superAdminApi, OrgWithStats } from '../../api/superAdmin';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/format';

const PLAN_COLOR: Record<string, string> = {
  active: 'bg-green-500/15 text-green-400',
  trialing: 'bg-yellow-500/15 text-yellow-400',
  canceled: 'bg-red-500/15 text-red-400',
  past_due: 'bg-orange-500/15 text-orange-400',
};

const PLAN_BADGE: Record<string, string> = {
  starter: 'bg-cyan-500/15 text-cyan-400',
  pro: 'bg-violet-500/15 text-violet-400',
  enterprise: 'bg-pink-500/15 text-pink-400',
  trialing: 'bg-gray-500/15 text-gray-400',
};

export default function SuperAdminOrganizations() {
  const [orgs, setOrgs] = useState<OrgWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<OrgWithStats | null>(null);
  const [detail, setDetail] = useState<any>(null);

  // Create form
  const [form, setForm] = useState({ orgName: '', subdomain: '', adminName: '', adminEmail: '', adminPassword: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    superAdminApi.getOrganizations().then(setOrgs).finally(() => setLoading(false));
  }, []);

  const loadDetail = async (org: OrgWithStats) => {
    setSelected(org);
    const d = await superAdminApi.getOrganizationDetail(org.id);
    setDetail(d);
  };

  const handleCreate = async () => {
    if (!form.orgName || !form.subdomain || !form.adminEmail || !form.adminPassword || !form.adminName) {
      return toast.error('All fields required');
    }
    setCreating(true);
    try {
      const result = await superAdminApi.createOrganization(form);
      toast.success(`Organization "${result.org.name}" created`);
      const updated = await superAdminApi.getOrganizations();
      setOrgs(updated);
      setShowCreate(false);
      setForm({ orgName: '', subdomain: '', adminName: '', adminEmail: '', adminPassword: '' });
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to create');
    } finally { setCreating(false); }
  };

  const handleSuspend = async (id: string) => {
    if (!confirm('Suspend this organization? All users will be deactivated.')) return;
    await superAdminApi.suspendOrganization(id);
    toast.success('Organization suspended');
    setOrgs(prev => prev.map(o => o.id === id ? { ...o, isActive: false } : o));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, isActive: false } : prev);
  };

  const handleReactivate = async (id: string) => {
    await superAdminApi.reactivateOrganization(id);
    toast.success('Organization reactivated');
    setOrgs(prev => prev.map(o => o.id === id ? { ...o, isActive: true } : o));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, isActive: true } : prev);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this organization and ALL its data? This cannot be undone.')) return;
    await superAdminApi.deleteOrganization(id);
    toast.success('Organization deleted');
    setOrgs(prev => prev.filter(o => o.id !== id));
    if (selected?.id === id) { setSelected(null); setDetail(null); }
  };

  const filtered = orgs.filter(o =>
    o.name.toLowerCase().includes(search.toLowerCase()) ||
    o.subdomain.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Organizations</h1>
          <p className="text-gray-400 text-sm">{orgs.length} total organizations</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} /> New Organization
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search organizations..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-gray-500 outline-none focus:border-red-500/50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* List */}
        <div className="lg:col-span-2 space-y-2 max-h-[600px] overflow-y-auto pr-1">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-500 py-12 text-sm">No organizations found</div>
          ) : (
            filtered.map(org => (
              <div
                key={org.id}
                onClick={() => loadDetail(org)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${selected?.id === org.id ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 bg-white/[0.02] hover:border-white/15'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${org.isActive !== false ? 'bg-green-400' : 'bg-red-400'}`} />
                      <p className="text-sm font-medium text-white truncate">{org.name}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 ml-3.5">{org.subdomain}.flowcrest.com</p>
                    <div className="flex items-center gap-2 mt-2 ml-3.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize ${PLAN_BADGE[org.subscription?.plan || 'trialing']}`}>
                        {org.subscription?.plan || 'trialing'}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize ${PLAN_COLOR[org.subscription?.status || 'trialing']}`}>
                        {org.subscription?.status || 'trialing'}
                      </span>
                      <span className="text-[10px] text-gray-500">{org.userCount} users</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-3">
          {!selected ? (
            <div className="h-64 rounded-2xl border border-white/5 bg-white/[0.02] flex items-center justify-center">
              <div className="text-center">
                <Building2 size={32} className="text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Select an organization to view details</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{selected.name}</h3>
                  <p className="text-sm text-gray-400">{selected.subdomain}.flowcrest.com</p>
                  <p className="text-xs text-gray-500 mt-1">Created {formatDate(selected.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  {selected.isActive !== false ? (
                    <button onClick={() => handleSuspend(selected.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 transition-colors">
                      <PauseCircle size={13} /> Suspend
                    </button>
                  ) : (
                    <button onClick={() => handleReactivate(selected.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
                      <PlayCircle size={13} /> Reactivate
                    </button>
                  )}
                  <button onClick={() => handleDelete(selected.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>

              {/* Subscription info */}
              <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Subscription</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Plan', value: selected.subscription?.plan || 'trialing' },
                    { label: 'Status', value: selected.subscription?.status || 'trialing' },
                    { label: 'Seats', value: selected.subscription?.seatCount || 3 },
                  ].map(item => (
                    <div key={item.label}>
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm font-medium text-white capitalize mt-0.5">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Users in org */}
              {detail?.users && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    Team Members ({detail.users.length})
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {detail.users.map((u: any) => (
                      <div key={u.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center text-xs font-bold text-violet-400">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm text-white">{u.name}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-400 capitalize">{u.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d0d1a] border border-white/10 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create Organization</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white"><X size={18} /></button>
            </div>
            {[
              { key: 'orgName', label: 'Organization Name', placeholder: 'Acme Corp' },
              { key: 'subdomain', label: 'Subdomain', placeholder: 'acme' },
              { key: 'adminName', label: 'Admin Name', placeholder: 'John Doe' },
              { key: 'adminEmail', label: 'Admin Email', placeholder: 'admin@acme.com' },
              { key: 'adminPassword', label: 'Admin Password', placeholder: 'Min 8 characters', type: 'password' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs text-gray-400 block mb-1">{f.label}</label>
                <input
                  type={f.type || 'text'}
                  placeholder={f.placeholder}
                  value={form[f.key as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-gray-500 outline-none focus:border-red-500/50"
                />
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-colors">Cancel</button>
              <button onClick={handleCreate} disabled={creating} className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors disabled:opacity-50">
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
