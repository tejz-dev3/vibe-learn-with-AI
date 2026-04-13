import { memo } from "react";

import { cn } from "@/lib/utils";

type SpinnerProps = {
  className?: string;
  label?: string;
};

function SpinnerComponent({ className, label = "Loading" }: SpinnerProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-2", className)}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/15",
          "border-t-sky-400 border-l-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.35)]"
        )}
      />
    </span>
  );
}

export const Spinner = memo(SpinnerComponent);
