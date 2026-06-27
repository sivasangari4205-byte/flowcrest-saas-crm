import { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverGlow?: boolean;
  noPadding?: boolean;
}

export function Card({ children, className, hoverGlow = false, noPadding = false, ...props }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={clsx(
        'bg-[var(--surface)] border border-[var(--border)] rounded-xl2 shadow-card dark:shadow-card-dark',
        hoverGlow && 'rim-glow transition-shadow hover:-translate-y-0.5',
        !noPadding && 'p-5',
        className,
      )}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
}
