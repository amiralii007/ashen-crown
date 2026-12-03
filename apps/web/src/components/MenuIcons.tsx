export function IconOnline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="16" fill="none" stroke="#C5A15B" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="6" fill="#C5A15B" opacity="0.35" />
      <path d="M16 32h32M32 16v32" stroke="#C5A15B" strokeWidth="1.5" opacity="0.7" />
    </svg>
  );
}

export function IconOffline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="20" y="10" width="24" height="44" rx="5" fill="#1E1B19" stroke="#66503A" strokeWidth="2" />
      <rect x="24" y="16" width="16" height="26" rx="2" fill="#C5A15B" opacity="0.35" />
      <circle cx="32" cy="48" r="2.5" fill="#C5A15B" />
    </svg>
  );
}

export function IconJoin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="22" fill="none" stroke="#782B32" strokeWidth="2.5" />
      <path d="M24 32h16M36 26l6 6-6 6" stroke="#C5A15B" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

export function IconRules({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="16" y="12" width="32" height="40" rx="3" fill="#D7C8A9" opacity="0.9" />
      <path d="M22 22h20M22 30h16M22 38h18" stroke="#66503A" strokeWidth="2" />
      <circle cx="44" cy="44" r="8" fill="#C5A15B" />
      <path d="M41 44h6M44 41v6" stroke="#171514" strokeWidth="1.5" />
    </svg>
  );
}
