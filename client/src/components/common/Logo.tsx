import { cn } from '@/utils/cn';

export function Logo({ collapsed = false, dark = false }: { collapsed?: boolean; dark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold',
          dark ? 'bg-primary text-sage-light' : 'bg-sage-light text-primary',
        )}
        aria-hidden
      >
        T
      </div>
      {!collapsed && (
        <span className={cn('text-xl font-extrabold tracking-wider', dark ? 'text-primary' : 'text-white')}>TEKZO</span>
      )}
    </div>
  );
}
