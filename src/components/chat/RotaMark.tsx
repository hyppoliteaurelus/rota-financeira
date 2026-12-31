export function RotaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <path
        d="M18 46c0-10 8-10 14-14s14-4 14-14"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="1 9"
        className="stroke-primary-foreground"
      />
      <circle cx="18" cy="46" r="6" className="fill-primary-foreground" />
      <circle cx="46" cy="18" r="6" className="fill-coral" />
    </svg>
  );
}
