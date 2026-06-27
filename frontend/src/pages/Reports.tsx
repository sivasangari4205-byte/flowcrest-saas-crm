import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileSpreadsheet, FileText, Trophy, XCircle, CheckCircle2, Wallet } from 'lucide-react';
import { reportsApi } from '../api/reports';
import { ReportSummary } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageLoader } from '../components/ui/Spinner';
import { StatCard } from '../components/shared/StatCard';
import { formatCurrency } from '../utils/format';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export default function Reports() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<'csv' | 'excel' | null>(null);

  useEffect(() => {
    reportsApi
      .summary()
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleExport = async (type: 'csv' | 'excel') => {
    setExporting(type);
    try {
      if (type === 'csv') {
        const blob = await reportsApi.downloadCsv();
        downloadBlob(blob, 'flowcrest-report.csv');
      } else {
        const blob = await reportsApi.downloadExcel();
        downloadBlob(blob, 'flowcrest-report.xlsx');
      }
      toast.success(`Exported as ${type.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(null);
    }
  };

  if (loading) return <PageLoader />;
  if (!summary) return null;

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Revenue and performance overview"
        action={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              icon={<FileText size={16} />}
              onClick={() => handleExport('csv')}
              isLoading={exporting === 'csv'}
            >
              Export CSV
            </Button>
            <Button
              icon={<FileSpreadsheet size={16} />}
              onClick={() => handleExport('excel')}
              isLoading={exporting === 'excel'}
            >
              Export Excel
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Wallet size={20} />} label="Total Revenue" value={formatCurrency(summary.totalRevenue)} tone="pink" />
        <StatCard icon={<Trophy size={20} />} label="Deals Won" value={summary.dealsWon} tone="success" delay={0.05} />
        <StatCard icon={<XCircle size={20} />} label="Deals Lost" value={summary.dealsLost} tone="warning" delay={0.1} />
        <StatCard icon={<CheckCircle2 size={20} />} label="Tickets Closed" value={summary.ticketsClosed} tone="cyan" delay={0.15} />
      </div>

      <Card>
        <h3 className="font-display font-semibold text-[var(--text-primary)] mb-1">Revenue Trend</h3>
        <p className="text-xs text-[var(--text-muted)] mb-4">Monthly revenue from won deals</p>
        {summary.monthlyRevenue.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-10 text-center">
            No revenue data yet — close some deals to see trends here.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={summary.monthlyRevenue}>
              <defs>
                <linearGradient id="reportRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EC4899" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#EC4899" stopOpacity={0} />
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
              <Area type="monotone" dataKey="revenue" stroke="#EC4899" strokeWidth={2.5} fill="url(#reportRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Download size={13} />
        Exports include every lead in the pipeline with stage, value, and assignment details.
      </div>
    </div>
  );
}
