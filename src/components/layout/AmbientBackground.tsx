"use client";

import { memo } from "react";

function FloatingOrbs() {
  return (
    <>
      <div className="absolute left-[8%] top-[22%] h-24 w-24 rounded-full border border-white/[0.06] bg-white/[0.02] blur-[1px]" />
      <div className="absolute right-[12%] top-[38%] h-16 w-16 rounded-full border border-indigo-400/20 bg-indigo-500/5" />
      <div className="absolute bottom-[28%] left-[18%] h-20 w-20 rounded-full border border-cyan-400/15 bg-cyan-500/5" />
      <div className="absolute bottom-[18%] right-[22%] h-14 w-14 rounded-full border border-fuchsia-400/20 bg-fuchsia-500/5" />
    </>
  );
}

function AmbientBackgroundComponent() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-500 ease-out"
    >
      <div className="absolute inset-0 bg-[#06060a]" />
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/80 via-[#0a0a12] to-fuchsia-950/50" />
      {/* Laptop (lg–xl): extra spotlight so single-column view feels premium */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_95%_65%_at_50%_18%,rgba(99,102,241,0.16),transparent_58%)] opacity-90 transition-opacity duration-300 lg:opacity-55" />
      <div className="absolute -left-1/4 top-[-20%] h-[55%] w-[70%] rounded-full bg-indigo-600/25 blur-[100px]" />
      <div className="absolute -right-1/4 bottom-[-15%] h-[50%] w-[65%] rounded-full bg-fuchsia-600/20 blur-[110px]" />
      <div className="absolute left-1/2 top-1/3 h-[40%] w-[45%] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[90px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_0%,rgba(99,102,241,0.18),transparent_55%)]" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2240%22%20height%3D%2240%22%3E%3Ccircle%20cx%3D%222%22%20cy%3D%222%22%20r%3D%221%22%20fill%3D%22rgba%28255%2C255%2C255%2C0.04%29%22%2F%3E%3C%2Fsvg%3E')] opacity-40" />
      <FloatingOrbs />
    </div>
  );
}

export const AmbientBackground = memo(AmbientBackgroundComponent);
