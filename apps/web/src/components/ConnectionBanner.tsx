import { useLocation } from "react-router-dom";
import { useGame } from "../store/gameStore";

/** Non-blocking banner shown when the live connection drops (spec §17). */
export function ConnectionBanner() {
  const connected = useGame((s) => s.connected);
  const token = useGame((s) => s.token);
  const { pathname } = useLocation();
  // Offline hot-seat mode is server-free; a "connection lost" warning is noise there.
  if (pathname === "/offline" || !token || connected) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-danger/90 px-4 py-2 text-center text-sm text-white">
      اتصال شما قطع شده است؛ در حال تلاش مجدد برای بازگردانی وضعیت بازی…
    </div>
  );
}
