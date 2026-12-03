import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Logo } from '@/components/common/Logo';
import { pageVariants } from '@/lib/motion';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="bg-primary relative hidden flex-col justify-between overflow-hidden p-12 lg:flex">
        <Logo />
        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl leading-tight font-extrabold text-white">Run your repair business with calm.</h2>
          <p className="mt-4 text-white/70">
            One simple platform for customers, service requests, TECH PARTNERS, jobs and payments.
          </p>
        </div>
        <p className="relative z-10 text-sm text-white/50">Built by team IVY · Innovation, Vision, Yield</p>
        <div className="bg-sage/25 absolute -right-24 -bottom-24 h-96 w-96 rounded-full" aria-hidden />
        <div className="bg-accent/20 absolute top-24 -right-12 h-48 w-48 rounded-full" aria-hidden />
      </div>
      <div className="bg-canvas flex items-center justify-center p-6 sm:p-12">
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo dark />
          </div>
          <h1 className="text-ink text-3xl font-extrabold">{title}</h1>
          <p className="text-muted mt-2 mb-8 text-sm">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="bg-danger-soft text-danger rounded-xl px-4 py-3 text-sm font-medium">
      {message}
    </div>
  );
}
