import type { HTMLAttributes, ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/utils/cn';
import { fadeUp, hoverLift } from '@/lib/motion';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('bg-surface border-line rounded-card shadow-card border', className)} {...props} />;
}

/** Card that animates in when placed inside a stagger container (variants: hidden/visible). */
export function AnimatedCard({ className, interactive = false, ...props }: HTMLMotionProps<'div'> & { interactive?: boolean }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={interactive ? hoverLift : undefined}
      className={cn('bg-surface border-line rounded-card shadow-card border', className)}
      {...props}
    />
  );
}

export function CardHeader({ title, action, subtitle }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 p-6 pb-0">
      <div>
        <h2 className="text-ink text-base font-bold">{title}</h2>
        {subtitle && <p className="text-muted mt-0.5 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
