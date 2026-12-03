import { useMemo } from "react";

/** Very subtle floating gold particles behind the app (disabled under reduced-motion via CSS). */
export function Particles() {
  const dots = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${(i * 53) % 100}%`,
        delay: `${(i % 9) * 1.3}s`,
        duration: `${14 + (i % 6) * 3}s`,
        scale: 0.4 + ((i % 5) * 0.3),
      })),
    [],
  );
  return (
    <div className="particles" aria-hidden="true">
      {dots.map((d, i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: d.left,
            animationDelay: d.delay,
            animationDuration: d.duration,
            transform: `scale(${d.scale})`,
          }}
        />
      ))}
    </div>
  );
}
