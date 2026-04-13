"use client";

import { motion } from "framer-motion";
import { memo } from "react";

type DemoDeckBannerProps = {
  visible: boolean;
};

function DemoDeckBannerComponent({ visible }: DemoDeckBannerProps) {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 480, damping: 32 }}
      className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3 py-2 text-center text-[11px] leading-snug text-indigo-200/90"
    >
      Demo deck · add{" "}
      <span className="font-mono text-[10px] text-indigo-100/90">
        GROQ_API_KEY
      </span>{" "}
      (free),{" "}
      <span className="font-mono text-[10px] text-indigo-100/90">
        OPENAI_API_KEY
      </span>
      , or{" "}
      {/* <span className="font-mono text-[10px] text-indigo-100/90">
        GEMINI_API_KEY
      </span>{" "} */}
      in <span className="font-mono text-[10px]">.env.local</span> for real AI.
    </motion.div>
  );
}

export const DemoDeckBanner = memo(DemoDeckBannerComponent);
