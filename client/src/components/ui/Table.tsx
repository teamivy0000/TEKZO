import type { HTMLAttributes, ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="border-line text-muted border-b text-xs tracking-wide uppercase">{children}</thead>;
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th className={cn('px-6 py-3.5 font-semibold', className)} {...props} />;
}

export function Tr({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('border-line hover:bg-canvas/60 border-b transition-colors last:border-0', className)} {...props} />;
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('px-6 py-4 align-middle', className)} {...props} />;
}

interface SortableThProps {
  label: string;
  active: boolean;
  direction: 'asc' | 'desc';
  onSort: () => void;
}

export function SortableTh({ label, active, direction, onSort }: SortableThProps) {
  const Icon = !active ? ChevronsUpDown : direction === 'asc' ? ArrowUp : ArrowDown;
  return (
    <Th aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button onClick={onSort} className="hover:text-ink inline-flex items-center gap-1.5 uppercase">
        {label}
        <Icon className={cn('h-3.5 w-3.5', active && 'text-primary')} />
      </button>
    </Th>
  );
}
