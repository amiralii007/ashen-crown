import { useState } from "react";
import { motion } from "framer-motion";
import { ROLE_META, UI_TERMS, type Role, type PrivateView } from "@ashen-crown/shared";
import { roleColors } from "../theme/ashen-crown-tokens";
import { RoleIdentityBlock, RolePortrait } from "./RolePortrait";

export function RoleReveal({ priv, onDone }: { priv: PrivateView; onDone: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const meta = ROLE_META[priv.role];
  const ring = roleColors[priv.role] ?? "#C5A15B";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="card-3d w-full max-w-sm"
        style={{ minHeight: 480 }}
      >
        <div className="card-3d-inner relative h-full w-full">
          {!revealed && (
            <motion.button
              onClick={() => setRevealed(true)}
              whileTap={{ scale: 0.98 }}
              className="gold-edge focus-ring imperial-panel absolute inset-0 flex min-h-[480px] flex-col items-center justify-center gap-4 rounded-3xl text-center"
            >
              <span className="font-display text-5xl text-gold" aria-hidden>
                ◈
              </span>
              <div className="text-lg font-bold">{UI_TERMS.reveal}</div>
              <div className="text-sm text-muted">روی کارت بزنید تا هویت مجمع آشکار شود</div>
            </motion.button>
          )}

          {revealed && (
            <div
              className="gold-edge imperial-panel relative flex min-h-[480px] flex-col items-center justify-between gap-4 rounded-3xl p-5 text-center"
              style={{ boxShadow: `0 0 34px ${ring}55` }}
            >
              <div className="w-full text-sm text-muted">{UI_TERMS.roleAssignment}</div>

              <RoleIdentityBlock role={priv.role} portraitSize={132} />

              {priv.seesWord && priv.word && (
                <div className="w-full rounded-xl border border-bronze/30 bg-surface2/80 px-3 py-2 text-sm">
                  <span className="text-muted">{UI_TERMS.category}: </span>
                  <span className="font-bold text-gold">{priv.category}</span>
                  <div className="mt-1 text-lg">
                    <span className="text-muted">{UI_TERMS.word}: </span>
                    <span className="font-extrabold text-parchment">{priv.word}</span>
                  </div>
                </div>
              )}

              <button
                onClick={onDone}
                className="focus-ring w-full rounded-xl bg-crimson/90 px-4 py-3 font-semibold text-text shadow-card hover:bg-crimson"
              >
                {UI_TERMS.ready} — {meta.nameFa}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function RoleChip({ role }: { role: Role }) {
  const ring = roleColors[role] ?? "#C5A15B";
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2.5 text-xs font-bold"
      style={{ background: `${ring}22`, color: ring, border: `1px solid ${ring}66` }}
    >
      <RolePortrait role={role} size={22} className="rounded-full" />
      {ROLE_META[role].nameFa}
    </span>
  );
}
