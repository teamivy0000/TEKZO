import { motion } from 'motion/react';
import { transitions } from '@/lib/motion';

export interface BarDatum {
  label: string;
  value: number;
  /** A Tailwind background class from the design tokens, e.g. "bg-primary". */
  barClass: string;
}

/** Small dependency-free horizontal bar chart. */
export function StatusBars({ data }: { data: BarDatum[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-5">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="text-ink font-semibold">{d.label}</span>
            <span className="text-muted font-medium">{d.value}</span>
          </div>
          <div className="bg-canvas h-2.5 overflow-hidden rounded-full">
            <motion.div
              className={`h-full rounded-full ${d.barClass}`}
              initial={{ width: 0 }}
              animate={{ width: `${(d.value / max) * 100}%` }}
              transition={transitions.base}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
