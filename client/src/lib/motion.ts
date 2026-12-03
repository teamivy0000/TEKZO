import type { Transition, Variants } from 'motion/react';

/**
 * Reusable animation presets. Components import these instead of inventing their own.
 * Reduced-motion is respected globally via <MotionConfig reducedMotion="user"> in App.tsx.
 */
export const easeOut = [0.22, 1, 0.36, 1] as const;

export const transitions = {
  fast: { duration: 0.15, ease: easeOut } satisfies Transition,
  base: { duration: 0.25, ease: easeOut } satisfies Transition,
  spring: { type: 'spring', stiffness: 380, damping: 32 } satisfies Transition,
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: transitions.base },
  exit: { opacity: 0, y: -4, transition: transitions.fast },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: transitions.base },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transitions.fast },
  exit: { opacity: 0, transition: transitions.fast },
};

export const modalPanel: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0, transition: transitions.base },
  exit: { opacity: 0, scale: 0.98, y: 6, transition: transitions.fast },
};

export const dropdownPanel: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: transitions.fast },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } },
};

export const toastVariants: Variants = {
  hidden: { opacity: 0, x: 24, scale: 0.98 },
  visible: { opacity: 1, x: 0, scale: 1, transition: transitions.base },
  exit: { opacity: 0, x: 24, transition: transitions.fast },
};

export const tapScale = { scale: 0.97 } as const;
export const hoverLift = { y: -2 } as const;
