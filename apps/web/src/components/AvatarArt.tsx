import type { AvatarId } from "@ashen-crown/shared";

/** Illustrated avatar faces (SVG) — replaces plain emoji for profile/identity. */
export function AvatarArt({ id, className }: { id: AvatarId; className?: string }) {
  const Comp = ART[id] ?? ArtSimorgh;
  return <Comp className={className} />;
}

type SvgProps = { className?: string };

function Frame({ className, children, bg }: SvgProps & { children: React.ReactNode; bg: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="g" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={bg} />
      <circle cx="32" cy="32" r="30" fill="url(#g)" />
      {children}
    </svg>
  );
}

function ArtSimorgh({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#1b3a4b">
      <path d="M18 38c6-14 22-18 28-8 2 4-1 10-6 12-7 3-16 1-22-4z" fill="#B4A58D" />
      <path d="M22 30c8-10 20-8 24 2" stroke="#C5A15B" strokeWidth="2" fill="none" />
      <circle cx="28" cy="34" r="2.2" fill="#EFE7D8" />
      <path d="M40 18c4 2 8 8 6 14" stroke="#782B32" strokeWidth="2" fill="none" />
    </Frame>
  );
}
function ArtDiv({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#3a1d1a">
      <ellipse cx="32" cy="34" rx="14" ry="12" fill="#E07A5F" />
      <path d="M22 26 26 18 30 26M34 26 38 16 42 26" stroke="#C9A227" strokeWidth="2.5" fill="none" />
      <circle cx="27" cy="34" r="2" fill="#0A0908" />
      <circle cx="37" cy="34" r="2" fill="#0A0908" />
      <path d="M26 42c4 3 8 3 12 0" stroke="#0A0908" strokeWidth="2" fill="none" />
    </Frame>
  );
}
function ArtZirak({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#1e2433">
      <path d="M16 34c0-10 8-18 16-18s16 8 16 18v6H16z" fill="#7C9CBF" />
      <path d="M20 30h24v8c0 6-5 10-12 10s-12-4-12-10z" fill="#F4EFE6" opacity="0.9" />
      <path d="M24 34h6M34 34h6" stroke="#0A0908" strokeWidth="2" />
      <circle cx="32" cy="22" r="3" fill="#C9A227" />
    </Frame>
  );
}
function ArtDad({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#243028">
      <path d="M20 40 32 18l12 22z" fill="#6BAA75" />
      <path d="M24 40h16v4H24z" fill="#C9A227" />
      <circle cx="32" cy="30" r="3" fill="#F4EFE6" />
      <path d="M28 24h8" stroke="#F4EFE6" strokeWidth="2" />
    </Frame>
  );
}
function ArtMardad({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#2a2233">
      <path d="M18 28h28v4H18zM30 20v28" stroke="#66503A" strokeWidth="3" />
      <circle cx="22" cy="40" r="6" fill="none" stroke="#C5A15B" strokeWidth="2.5" />
      <circle cx="42" cy="40" r="6" fill="none" stroke="#782B32" strokeWidth="2.5" />
    </Frame>
  );
}
function ArtCypress({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#1a2a22">
      <path d="M32 12c8 10 10 18 8 28H24c-2-10 0-18 8-28z" fill="#6BAA75" />
      <rect x="30" y="40" width="4" height="10" fill="#8B6914" />
    </Frame>
  );
}
function ArtLion({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#3a2a14">
      <circle cx="32" cy="34" r="12" fill="#C9A227" />
      <circle cx="32" cy="34" r="8" fill="#E7C56A" />
      <circle cx="28" cy="33" r="1.6" fill="#0A0908" />
      <circle cx="36" cy="33" r="1.6" fill="#0A0908" />
      <path d="M29 38c2 2 4 2 6 0" stroke="#0A0908" strokeWidth="1.5" fill="none" />
    </Frame>
  );
}
function ArtEagle({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#1c2430">
      <path d="M14 34c10-8 26-8 36 0-8 4-14 8-18 8s-10-4-18-8z" fill="#7C9CBF" />
      <path d="M30 28 36 34 30 40" fill="#C9A227" />
      <circle cx="26" cy="32" r="2" fill="#F4EFE6" />
    </Frame>
  );
}
function ArtFox({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#3a2418">
      <path d="M18 40 24 20 32 30 40 20 46 40z" fill="#E07A5F" />
      <circle cx="28" cy="34" r="1.8" fill="#0A0908" />
      <circle cx="36" cy="34" r="1.8" fill="#0A0908" />
      <path d="M30 38h4" stroke="#0A0908" strokeWidth="1.5" />
    </Frame>
  );
}
function ArtOwl({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#242018">
      <ellipse cx="32" cy="34" rx="14" ry="16" fill="#8B7355" />
      <circle cx="26" cy="32" r="5" fill="#F4EFE6" />
      <circle cx="38" cy="32" r="5" fill="#F4EFE6" />
      <circle cx="26" cy="32" r="2" fill="#0A0908" />
      <circle cx="38" cy="32" r="2" fill="#0A0908" />
      <path d="M30 40h4l-2 3z" fill="#C9A227" />
    </Frame>
  );
}
function ArtWolf({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#1e2228">
      <path d="M18 40 24 22 32 28 40 22 46 40 32 46z" fill="#7C9CBF" />
      <circle cx="28" cy="34" r="1.8" fill="#0A0908" />
      <circle cx="36" cy="34" r="1.8" fill="#0A0908" />
      <path d="M30 38 32 40 34 38" fill="#F4EFE6" />
    </Frame>
  );
}
function ArtRam({ className }: SvgProps) {
  return (
    <Frame className={className} bg="#2a2418">
      <circle cx="32" cy="36" r="11" fill="#D2B48C" />
      <path d="M18 28c-4-6 2-12 8-8M46 28c4-6-2-12-8-8" stroke="#C9A227" strokeWidth="3" fill="none" />
      <circle cx="28" cy="35" r="1.6" fill="#0A0908" />
      <circle cx="36" cy="35" r="1.6" fill="#0A0908" />
    </Frame>
  );
}

const ART: Record<AvatarId, (p: SvgProps) => JSX.Element> = {
  simorgh: ArtSimorgh,
  siahdel: ArtDiv,
  hoshyar: ArtZirak,
  oathbreaker: ArtDad,
  bladelord: ArtMardad,
  cypress: ArtCypress,
  lion: ArtLion,
  eagle: ArtEagle,
  fox: ArtFox,
  owl: ArtOwl,
  wolf: ArtWolf,
  ram: ArtRam,
};
