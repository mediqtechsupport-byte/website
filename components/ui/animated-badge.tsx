"use client";

import * as React from "react";

export type AnimatedBadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  text?: string;
  dotColor?: string;
};

/**
 * Minimal 21st.dev-style status pill with pulsing indicator dot and subtle text shimmer.
 */
export const AnimatedBadge = React.forwardRef<HTMLSpanElement, AnimatedBadgeProps>(
  ({ text = "Latest Product", dotColor = "#72c5f8", className = "", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={`inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-[#060f26]/60 px-2.5 py-1 text-[10px] font-medium leading-none tracking-[0.01em] text-slate-200 backdrop-blur-md select-none ${className}`}
        {...props}
      >
        <span className="relative flex size-1.5 shrink-0 items-center justify-center" aria-hidden="true">
          <span
            className="absolute inline-flex size-full animate-ping rounded-full opacity-60"
            style={{ backgroundColor: dotColor }}
          />
          <span
            className="relative inline-flex size-1.5 rounded-full"
            style={{ backgroundColor: dotColor }}
          />
        </span>
        <span>{text}</span>
      </span>
    );
  },
);
AnimatedBadge.displayName = "AnimatedBadge";

export default AnimatedBadge;
