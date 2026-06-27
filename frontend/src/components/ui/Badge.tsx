import { ReactNode } from 'react';
import clsx from 'clsx';

type Tone = 'violet' | 'pink' | 'cyan' | 'success' | 'warning' | 'danger' | 'neutral';

const toneStyles: Record<Tone, string> = {
  violet: 'bg-violet/10 text-violet border-violet/30',
  pink: 'bg-pink/10 text-pink border-pink/30',
  cyan: 'bg-cyan/10 text-cyan-deep dark:text-cyan border-cyan/30',
  success: 'bg-success/10 text-success border-success/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/30',
  neutral: 'bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border)]',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const map = {
    high: { tone: 'danger' as Tone, label: '🔴 High' },
    medium: { tone: 'warning' as Tone, label: '🟡 Medium' },
    low: { tone: 'success' as Tone, label: '🟢 Low' },
  };
  const { tone, label } = map[priority];
  return <Badge tone={tone}>{label}</Badge>;
}
