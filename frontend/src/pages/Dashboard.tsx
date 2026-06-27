import { useEffect, useState } from 'react';
import {
  Users,
  GitBranch,
  Trophy,
  Wallet,
  Ticket as TicketIcon,
  Activity as ActivityIcon,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { dashboardApi } from '../api/dashboard';
import { DashboardOverview } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/shared/StatCard';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, timeAgo, STAGE_LABELS } from '../utils/format';

const STAGE_COLORS: Record<string, string> = {
  new_lead: '#22D3EE',
  contacted: '#8B5CF6',
  proposal_sent: '#EC4899',
  negotiation: '#FBBF24',
  won: '#34D399',
  lost: '#FB7185',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .overview()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const stageData = Object.entries(data.leadStatusChart).map(([stage, count]) => ({
    stage: STAGE_LABELS[stage] || stage,
    key: stage,
    count,
  }));

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0]} 👋`}
        subtitle="Here's what's happening across your CRM today."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard icon={<Users size={20} />} label="Total Customers" value={data.cards.totalCustomers} tone="violet" delay={0} />
        <StatCard icon={<GitBranch size={20} />} label="Total Leads" value={data.cards.totalLeads} tone="cyan" delay={0.05} />
        <StatCard icon={<Trophy size={20} />} label="Deals Won" value={data.cards.dealsWon} tone="success" delay={0.1} />
        <StatCard icon={<Wallet size={20} />} label="Revenue" value={formatCurrency(data.cards.revenue)} tone="pink" delay={0.15} />
        <StatCard icon={<TicketIcon size={20} />} label="Open Tickets" value={data.cards.openTickets} tone="warning" delay={0.2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <Card className="lg:col-span-2">
          <h3 className="font-display font-semibold text-[var(--text-primary)] mb-1">Monthly Revenue</h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">Revenue from deals marked as Won</p>
          {data.monthlyRevenueChart.length === 0 ? (
            <EmptyState icon={<Wallet size={28} />} title="No revenue yet" description="Won deals will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={data.monthlyRevenueChart}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    fontSize: 13,
                  }}
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h3 className="font-display font-semibold text-[var(--text-primary)] mb-1">Lead Status</h3>
          <p className="text-xs text-[var(--text-muted)] mb-4">Leads by pipeline stage</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stageData} layout="vertical" margin={{ left: 8 }}>
              <XAxis type="number" hide />
              <YAxis
                dataKey="stage"
                type="category"
                stroke="var(--text-muted)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={90}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  fontSize: 13,
                }}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16}>
                {stageData.map((entry) => (
                  <Cell key={entry.key} fill={STAGE_COLORS[entry.key]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <h3 className="font-display font-semibold text-[var(--text-primary)] mb-1">Recent Activity</h3>
        <p className="text-xs text-[var(--text-muted)] mb-4">Latest updates across the team</p>
        {data.recentActivities.length === 0 ? (
          <EmptyState icon={<ActivityIcon size={28} />} title="No activity yet" description="Add a customer or lead to see updates here." />
        ) : (
          <div className="space-y-1">
            {data.recentActivities.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-violet shrink-0" />
                <p className="text-sm text-[var(--text-primary)] flex-1 min-w-0">{a.description}</p>
                <span className="text-xs text-[var(--text-muted)] shrink-0">{timeAgo(a.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
