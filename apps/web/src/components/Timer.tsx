import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatDuration } from "@ashen-crown/game-engine";
import type { GameSnapshot } from "@ashen-crown/shared";

/**
 * Derives remaining time purely from server-authoritative fields:
 * a one-time local↔server clock offset + the absolute phaseEndsAt.
 * Refreshing the page re-fetches the snapshot and resumes the true countdown.
 */
export function useCountdown(snapshot: GameSnapshot | null): number {
  const offsetRef = useRef<number>(0);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!snapshot) return;
    // local time that corresponds to server's serverNow at snapshot receipt
    offsetRef.current = Date.now() - snapshot.serverNow;
    const tick = () => {
      if (snapshot.phaseEndsAt == null) return setRemaining(0);
      const serverNow = Date.now() - offsetRef.current;
      setRemaining(Math.max(0, snapshot.phaseEndsAt - serverNow));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [snapshot]);

  return remaining;
}

export function Timer({ snapshot }: { snapshot: GameSnapshot | null }) {
  const remaining = useCountdown(snapshot);
  const timed = snapshot?.phaseEndsAt != null;
  const danger = timed && remaining <= 10_000 && remaining > 0;
  const ended = timed && remaining === 0;

  return (
    <div
      dir="ltr"
      className={
        "tnum inline-flex items-center rounded-xl px-3 py-1.5 text-2xl font-bold tabular-nums transition " +
        (danger ? "bg-danger/20 text-parchment" : "bg-surface2/70 text-gold")
      }
      role="timer"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={danger ? "d" : "n"}
          initial={{ scale: danger ? 1.15 : 1 }}
          animate={{ scale: 1, opacity: 1 }}
          className={danger ? "animate-pulse" : ""}
        >
          {ended ? "پایان زمان" : formatDuration(remaining)}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
