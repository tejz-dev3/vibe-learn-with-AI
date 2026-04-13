"use client";

import { motion, useReducedMotion } from "framer-motion";
import { memo, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
  className?: string;
};

function AppShellComponent({ children, className }: AppShellProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col items-stretch justify-start">
      <motion.div
        className={cn(
          "relative flex min-h-0 w-full max-w-[min(100%,400px)] flex-1 flex-col overflow-hidden rounded-none",
          "bg-vibe-bg glow-ring",
          "sm:mx-auto sm:rounded-[1.35rem]",
          /* Avoid min(100dvh,100%) — % can resolve to 0 before parent height exists and collapse the shell */
          "max-h-[100dvh]",
          "border border-white/[0.09] shadow-glass-lg",
          "transition-[border-radius,box-shadow] duration-300 ease-out"
        )}
        initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 14, scale: reducedMotion ? 1 : 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className={cn(
            "scrollbar-vibe flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pb-[max(0px,env(safe-area-inset-bottom))] overscroll-y-contain",
            className
          )}
          initial={{ opacity: reducedMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reducedMotion ? 0 : 0.08, duration: reducedMotion ? 0 : 0.35 }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

export const AppShell = memo(AppShellComponent);
