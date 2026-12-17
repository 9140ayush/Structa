/**
 * lib/marketing-motion.ts
 *
 * Shared Framer Motion transitions, springs, and variants aligned with files/design.md §6.
 */

import type { Transition, Variants } from "framer-motion";

export const MOTION_EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const MOTION_EASE_SLOW = [0.22, 1, 0.36, 1] as const;

export const TRANSITION_FAST: Transition = {
  duration: 0.12,
  ease: "easeOut",
};

export const TRANSITION_BASE: Transition = {
  duration: 0.2,
  ease: "easeOut",
};

export const TRANSITION_SLOW: Transition = {
  duration: 0.35,
  ease: MOTION_EASE_SLOW,
};

export const SPRING_PRESS: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 17,
};

export const SPRING_PANEL: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 28,
};

export const VIEWPORT_ONCE = {
  once: true,
  margin: "-80px",
} as const;

export function createRevealVariants(reducedMotion: boolean | null, delay = 0): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1, y: 0 },
      visible: { opacity: 1, y: 0 },
    };
  }
  return {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        delay,
        ease: MOTION_EASE_SLOW,
      },
    },
  };
}

export function createStaggerContainer(reducedMotion: boolean | null, stagger = 0.07): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1 },
      visible: { opacity: 1 },
    };
  }
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: 0.05,
      },
    },
  };
}

export function createWordRevealVariants(reducedMotion: boolean | null): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 1, y: 0, filter: "blur(0px)" },
      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
    };
  }
  return {
    hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.42,
        ease: MOTION_EASE_SLOW,
      },
    },
  };
}
