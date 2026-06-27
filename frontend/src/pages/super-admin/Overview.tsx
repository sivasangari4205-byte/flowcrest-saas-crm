import { useEffect, useState } from 'react';
import { Building2, Users, CreditCard, TrendingUp, Activity, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { superAdminApi, PlatformStats } from '../../api/superAdmin';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const CARD_COLORS = [
  'from-violet-500/20 to-violet-500/5 border-violet-500/20',
  'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
  'from-green-500/20 to-green-500/5 border-green-500/20',
  'from-orange-500/20 to-orange-500/5 border-orange-500/20',
];
const PIE_COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function SuperAdminOverview() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    superAdminApi.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const cards = [
    { label: 'Total Organizations', value: stats?.totalOrgs || 0, icon: Building2, color: CARD_COLORS[0] },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: CARD_COLORS[1] },
    { label: 'Active Subscriptions', value: stats?.activeSubscriptions || 0, icon: CheckCircle, color: CARD_COLORS[2] },
    { label: 'Monthly Revenue (MRR)', value: `₹${(stats?.mrr || 0).toLocaleString()}`, icon: DollarSign, color: CARD_COLORS[3] },
  ];

  const pieData = Object.entries(stats?.planBreakdown || {})
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));

  const growthData = (stats?.orgGrowth || []).map(g => ({ month: g.month, orgs: parseInt(g.count) }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
        <p className="text-gray-400 text-sm mt-1">Real-time metrics across all organizations</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <div key={card.label} className={`rounded-2xl border bg-gradient-to-b ${card.color} p-5`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 text-xs font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
                <card.icon size={18} className="text-gray-300" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Org Growth Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={15} className="text-violet-400" /> Organization Growth
          </h3>
          {growthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={growthData}>
                <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="orgs" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="New Orgs" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">No growth data yet</div>
          )}
        </div>

        {/* Plan Distribution */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <CreditCard size={15} className="text-cyan-400" /> Plan Distribution
          </h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2d2d44', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-gray-400">{d.name}</span>
                    </div>
                    <span className="text-white font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-500 text-sm">No subscriptions yet</div>
          )}
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
            <CheckCircle size={18} className="text-green-400" />
          </div>
          <div>
            <p className="text-xl font-bold text-white">{stats?.activeSubscriptions || 0}</p>
            <p className="text-xs text-gray-400">Active Paid Plans</p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
            <Clock size={18} className="text-yellow-400" />
          </div>
          <div>
            <p className="text-xl font-bold text-white">{stats?.trialSubscriptions || 0}</p>
            <p className="text-xs text-gray-400">On Free Trial</p>
          </div>
        </div>
      </div>
    </div>
  );
}
