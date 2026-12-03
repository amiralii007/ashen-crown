import { AnimatePresence, motion } from "framer-motion";
import { useGame } from "../store/gameStore";

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  const dismiss = useGame((s) => s.dismissToast);
  return (
    <div className="fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-3">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            onClick={() => dismiss(t.id)}
            className={
              "gold-edge max-w-md rounded-xl px-4 py-2.5 text-sm shadow-card backdrop-blur " +
              (t.kind === "error"
                ? "bg-danger/20 text-red-100"
                : t.kind === "success"
                  ? "bg-gold/20 text-parchment"
                  : "bg-surface2/80 text-text")
            }
          >
            {t.text}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
