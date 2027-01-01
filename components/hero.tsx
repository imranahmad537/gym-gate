import type { ReactNode } from 'react';

/** Black feature card with a soft lavender and yellow glow. Stays black in both themes. */
export function HeroCard({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`animate-sheet-up relative isolate overflow-hidden rounded-[32px] bg-[#111114] text-white ring-1 ring-white/10 ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_100%_0%,rgba(185,174,248,0.5),transparent_55%),radial-gradient(circle_at_0%_110%,rgba(251,224,138,0.26),transparent_50%)]"
      />
      {children}
    </div>
  );
}
