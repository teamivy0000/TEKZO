import type { LucideIcon } from 'lucide-react';
import { AnimatedCard, Badge, Skeleton } from '@/components/ui';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value?: number | string;
  icon: LucideIcon;
  loading?: boolean;
  /** Module not built yet: shows a "Soon" badge instead of a number. No fake data. */
  comingSoon?: boolean;
  highlight?: boolean;
}

export function StatCard({ label, value, icon: Icon, loading, comingSoon, highlight }: StatCardProps) {
  return (
    <AnimatedCard
      interactive={!comingSoon}
      className={cn('p-6', highlight && 'bg-primary border-primary', comingSoon && 'bg-surface/60')}
    >
      <div className="flex items-start justify-between">
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-xl',
            highlight ? 'bg-white/15 text-white' : 'bg-sage-light text-primary',
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {comingSoon && <Badge tone="accent">Soon</Badge>}
      </div>
      <p className={cn('mt-5 text-sm font-semibold', highlight ? 'text-white/70' : 'text-muted')}>{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-9 w-20" />
      ) : (
        <p className={cn('mt-1 text-3xl font-extrabold', highlight ? 'text-white' : comingSoon ? 'text-muted/50' : 'text-ink')}>
          {comingSoon ? '—' : value}
        </p>
      )}
    </AnimatedCard>
  );
}
