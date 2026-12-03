import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('bg-sage-light/70 animate-pulse rounded-lg', className)} aria-hidden />;
}
