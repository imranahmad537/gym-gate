/**
 * GymGate mark: a "G" whose crossbar is a loaded barbell. The ring uses the
 * current text colour; the plates use the accent colours.
 * Keep the shapes in sync with scripts/make-icons.mjs.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M18.36 5.64A9 9 0 1 0 21 12H13"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="10.8" y="7.8" width="3" height="8.4" rx="1.5" fill="var(--acc)" />
      <rect x="7.4" y="9.6" width="2.4" height="4.8" rx="1.2" fill="var(--acc2)" />
    </svg>
  );
}
