import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { normalizeAccent, normalizeAvatarId, type AvatarId } from "@ashen-crown/shared";
import { useGame, type Profile } from "./store/gameStore";
import { connectSocket, resetSocket } from "./lib/socket";
import { readIdentityRaw, writeIdentityRaw } from "./lib/storage";
import { Particles } from "./components/Particles";
import { Toasts } from "./components/Toasts";
import { ConnectionBanner } from "./components/ConnectionBanner";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Menu } from "./pages/Menu";
import { Profile as ProfilePage } from "./pages/Profile";
import { CreateRoom } from "./pages/CreateRoom";
import { JoinRoom } from "./pages/JoinRoom";
import { Lobby } from "./pages/Lobby";
import { Game } from "./pages/Game";
import { Rules } from "./pages/Rules";
import { Privacy } from "./pages/Privacy";
import { ContentReserve } from "./pages/ContentReserve";
import { Offline } from "./pages/Offline";
import { applyRouteSeo } from "./lib/seo";

export function App() {
  const token = useGame((s) => s.token);
  const setIdentity = useGame((s) => s.setIdentity);
  const loc = useLocation();

  useEffect(() => {
    applyRouteSeo(loc.pathname);
  }, [loc.pathname]);

  // Hydrate persisted identity once on mount — never during render.
  useEffect(() => {
    const raw = readIdentityRaw();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as {
        token: string;
        uid: string;
        profile: Profile;
      };
      if (!parsed.token || !parsed.uid || !parsed.profile) return;
      const profile: Profile = {
        displayName: parsed.profile.displayName,
        avatarId: normalizeAvatarId(parsed.profile.avatarId) as AvatarId,
        accent: normalizeAccent(parsed.profile.accent),
      };
      const next = { token: parsed.token, uid: parsed.uid, profile };
      writeIdentityRaw(JSON.stringify(next));
      setIdentity(next);
    } catch {
      /* ignore corrupt storage */
    }
  }, [setIdentity]);

  const isOffline = loc.pathname === "/offline";
  useEffect(() => {
    if (isOffline || !token) {
      resetSocket();
      return;
    }
    connectSocket();
  }, [token, isOffline]);

  const authed = Boolean(token);

  return (
    <div className="relative min-h-full">
      <Particles />
      <ConnectionBanner />
      <Toasts />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/content-reserve" element={<ContentReserve />} />
          <Route
            path="/login"
            element={authed ? <Navigate to={returnPathFromState(loc.state)} replace /> : <Login />}
          />
          <Route path="/menu" element={<RequireAuth><Menu /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/create" element={<RequireAuth><CreateRoom /></RequireAuth>} />
          <Route path="/join" element={<RequireAuth><JoinRoom /></RequireAuth>} />
          <Route path="/lobby" element={<RequireAuth><Lobby /></RequireAuth>} />
          <Route path="/game" element={<RequireAuth><Game /></RequireAuth>} />
          <Route path="/offline" element={<Offline />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function returnPathFromState(state: unknown): string {
  const from = (state as { from?: string } | null)?.from;
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) return "/menu";
  return from;
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useGame((s) => s.token);
  const loc = useLocation();
  if (!token) {
    // Keep query string (e.g. /join?code=ABC123) so invite links survive login.
    const from = `${loc.pathname}${loc.search}`;
    return <Navigate to="/login" state={{ from }} replace />;
  }
  return <>{children}</>;
}
