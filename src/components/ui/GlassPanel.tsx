"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { memo } from "react";

import { cn } from "@/lib/utils";

type GlassPanelProps = HTMLMotionProps<"div">;

function GlassPanelComponent({ className, children, ...props }: GlassPanelProps) {
  return (
    <motion.div
      className={cn(
        "rounded-2xl border border-white/[0.12] bg-white/[0.045] shadow-glass backdrop-blur-2xl",
        "transition-shadow duration-300 hover:border-white/[0.16] hover:shadow-[0_12px_40px_rgba(99,102,241,0.12)]",
        className
      )}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const GlassPanel = memo(GlassPanelComponent);
