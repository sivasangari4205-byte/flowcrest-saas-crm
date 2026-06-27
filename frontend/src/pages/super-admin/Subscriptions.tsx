import { useEffect, useState } from 'react';
import { CreditCard, Search, Edit2, Check, X } from 'lucide-react';
import { superAdminApi, PlatformSubscription } from '../../api/superAdmin';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/format';

const PLAN_PRICES: Record<string, number> = { starter: 999, pro: 2999, enterprise: 9999 };
const STATUS_COLOR: Record<string, string> = {
  active: 'bg-green-500/15 text-green-400',
  trialing: 'bg-yellow-500/15 text-yellow-400',
  canceled: 'bg-red-500/15 text-red-400',
  past_due: 'bg-orange-500/15 text-orange-400',
};
const PLAN_COLOR: Record<string, string> = {
  starter: 'bg-cyan-500/15 text-cyan-400',
  pro: 'bg-violet-500/15 text-violet-400',
  enterprise: 'bg-pink-500/15 text-pink-400',
  trialing: 'bg-gray-500/15 text-gray-400',
};

export default function SuperAdminSubscriptions() {
  const [subs, setSubs] = useState<PlatformSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlan, setEditPlan] = useState('');
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    superAdminApi.getSubscriptions().then(setSubs).finally(() => setLoading(false));
  }, []);

  const startEdit = (sub: PlatformSubscription) => {
    setEditingId(sub.organizationId);
    setEditPlan(sub.plan);
    setEditStatus(sub.status);
  };

  const handleOverride = async (orgId: string) => {
    try {
      await superAdminApi.overridePlan(orgId, editPlan, editStatus);
      setSubs(prev => prev.map(s => s.organizationId === orgId ? { ...s, plan: editPlan, status: editStatus } : s));
      toast.success('Subscription updated');
      setEditingId(null);
    } catch { toast.error('Failed to update'); }
  };

  const totalMRR = subs.filter(s => s.status === 'active').reduce((sum, s) => sum + (PLAN_PRICES[s.plan] || 0), 0);

  const filtered = subs.filter(s =>
    (s.organization?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    s.plan.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Subscriptions</h1>
          <p className="text-gray-400 text-sm">{subs.length} subscriptions · MRR: <span className="text-green-400 font-semibold">₹{totalMRR.toLocaleString()}</span></p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {['active', 'trialing', 'past_due', 'canceled'].map(status => {
          const count = subs.filter(s => s.status === status).length;
          return (
            <div key={status} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-xs text-gray-500 capitalize">{status.replace('_', ' ')}</p>
              <p className="text-xl font-bold text-white mt-1">{count}</p>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${STATUS_COLOR[status]}`}>{status}</span>
            </div>
          );
        })}
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by organization or plan..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-gray-500 outline-none focus:border-red-500/50" />
      </div>

      <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['Organization', 'Plan', 'Status', 'Seats', 'Renews', 'Actions'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 first:pl-5 last:pr-5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">No subscriptions found</td></tr>
            ) : filtered.map(sub => (
              <tr key={sub.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 pl-5">
                  <p className="text-sm text-white font-medium">{sub.organization?.name || 'Unknown'}</p>
                  <p className="text-xs text-gray-500">{sub.organization?.subdomain}</p>
                </td>
                <td className="px-4 py-3">
                  {editingId === sub.organizationId ? (
                    <select value={editPlan} onChange={e => setEditPlan(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-xs outline-none">
                      {['trialing', 'starter', 'pro', 'enterprise'].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${PLAN_COLOR[sub.plan] || ''}`}>{sub.plan}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === sub.organizationId ? (
                    <select value={editStatus} onChange={e => setEditStatus(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-xs outline-none">
                      {['trialing', 'active', 'past_due', 'canceled'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[sub.status] || ''}`}>{sub.status}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-gray-400">{sub.seatCount}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{sub.currentPeriodEnd ? formatDate(sub.currentPeriodEnd) : '—'}</td>
                <td className="px-4 py-3 pr-5">
                  {editingId === sub.organizationId ? (
                    <div className="flex gap-1.5">
                      <button onClick={() => handleOverride(sub.organizationId)} className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"><Check size={13} /></button>
                      <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"><X size={13} /></button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(sub)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"><Edit2 size={13} /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
