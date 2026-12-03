import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.to && !last ? (
              <Link to={item.to} className="text-muted hover:text-ink font-medium">
                {item.label}
              </Link>
            ) : (
              <span className={last ? 'text-ink font-semibold' : 'text-muted font-medium'}>{item.label}</span>
            )}
            {!last && <ChevronRight className="text-muted/60 h-3.5 w-3.5" />}
          </span>
        );
      })}
    </nav>
  );
}
