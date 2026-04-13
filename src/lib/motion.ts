import type { Transition } from "framer-motion";

/** Spring preset tuned for cards + UI; pass `true` for reduced motion (instant / minimal). */
export function springTransition(reducedMotion: boolean): Transition {
  if (reducedMotion) {
    return { duration: 0 };
  }
  return { type: "spring", stiffness: 420, damping: 34 };
}

export function springDrag(reducedMotion: boolean): Transition {
  if (reducedMotion) {
    return { duration: 0 };
  }
  return { type: "spring", stiffness: 520, damping: 38, mass: 0.75 };
}

export function springExit(reducedMotion: boolean): Transition {
  if (reducedMotion) {
    return { duration: 0 };
  }
  return { type: "spring", stiffness: 420, damping: 32, mass: 0.78 };
}
