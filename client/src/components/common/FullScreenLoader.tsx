import { motion } from 'motion/react';
import { Logo } from './Logo';

export function FullScreenLoader({ label = 'Loading TEKZO…' }: { label?: string }) {
  return (
    <div className="bg-canvas flex min-h-screen flex-col items-center justify-center gap-5">
      <Logo dark />
      <motion.div
        className="bg-sage h-1 w-24 rounded-full"
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      />
      <p className="text-muted text-sm">{label}</p>
    </div>
  );
}
