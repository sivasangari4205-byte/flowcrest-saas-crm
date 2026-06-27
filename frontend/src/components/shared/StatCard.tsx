import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';

export function StatCard({
  icon,
  label,
  value,
  tone = 'violet',
  delay = 0,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  tone?: 'violet' | 'pink' | 'cyan' | 'success' | 'warning';
  delay?: number;
}) {
  const toneBg: Record<string, string> = {
    violet: 'bg-violet/10 text-violet',
    pink: 'bg-pink/10 text-pink',
    cyan: 'bg-cyan/10 text-cyan-deep dark:text-cyan',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card hoverGlow className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${toneBg[tone]}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-[var(--text-muted)] font-medium">{label}</p>
          <p className="font-mono text-2xl font-bold text-[var(--text-primary)] mt-0.5 truncate">
            {value}
          </p>
        </div>
      </Card>
    </motion.div>
  );
}
