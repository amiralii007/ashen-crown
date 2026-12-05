import { Link, useNavigate } from "react-router-dom";
import { PRODUCT, UI_TERMS } from "@ashen-crown/shared";
import { useGame } from "../store/gameStore";
import { resetSocket } from "../lib/socket";
import { clearIdentity, clearRoomCode } from "../lib/storage";
import { AdSlot } from "../ads";
import { BrandLogo } from "../components/BrandLogo";
import { ProfileCard } from "../components/ProfileCard";
import { IconOnline, IconOffline, IconJoin, IconRules } from "../components/MenuIcons";
import { Button, Page } from "../components/ui";

export function Menu() {
  const nav = useNavigate();
  const profile = useGame((s) => s.profile);
  const room = useGame((s) => s.room);
  const clearActiveRoom = useGame((s) => s.clearActiveRoom);

  function logout() {
    clearIdentity();
    clearRoomCode();
    resetSocket();
    clearActiveRoom();
    useGame.getState().setIdentity({ token: "", uid: "", profile: null as never });
    nav("/");
  }

  return (
    <Page className="mx-auto w-full max-w-lg gap-5 sm:max-w-5xl">
      <header className="flex items-center justify-between gap-3">
        <BrandLogo size={44} withWordmark />
        <Button variant="ghost" className="shrink-0 px-3 py-2 text-sm" onClick={() => nav("/profile")}>
          ویرایش
        </Button>
      </header>

      {profile && (
        <button
          type="button"
          onClick={() => nav("/profile")}
          className="focus-ring w-full rounded-2xl transition hover:brightness-110"
        >
          <ProfileCard
            displayName={profile.displayName}
            avatarId={profile.avatarId}
            accent={profile.accent}
            subtitle="برای ویرایش لمس کنید"
          />
        </button>
      )}

      {room && (room.status === "LOBBY" || room.status === "IN_GAME") && (
        <div className="gold-edge flex flex-col items-center gap-3 rounded-2xl bg-gold/10 p-4 text-center ring-1 ring-gold/25 sm:flex-row sm:justify-between sm:text-right">
          <div>
            <div className="text-sm text-muted">مجمع فعال</div>
            <div className="font-bold">
              {room.settings.name} <span className="text-gold">({room.code})</span>
            </div>
          </div>
          <Button
            variant="primary"
            className="w-full sm:w-auto"
            onClick={() => nav(room.status === "IN_GAME" ? "/game" : "/lobby")}
          >
            ادامه
          </Button>
        </div>
      )}

      <main className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <MenuCard
          icon={<IconOnline className="h-14 w-14" />}
          title={UI_TERMS.online}
          desc="مجمع بساز و با دوستان روی شبکه وارد شوید."
          onClick={() => nav("/create")}
          accent="gold"
        />
        <MenuCard
          icon={<IconOffline className="h-14 w-14" />}
          title={UI_TERMS.offline}
          desc="یک گوشی، دست‌به‌دست، دور یک حلقه."
          onClick={() => nav("/offline")}
          accent="bronze"
        />
        <MenuCard
          icon={<IconJoin className="h-14 w-14" />}
          title={UI_TERMS.joinRoom}
          desc="با مُهر دعوت وارد مجمع شو."
          onClick={() => nav("/join")}
          accent="crimson"
        />
        <MenuCard
          icon={<IconRules className="h-14 w-14" />}
          title={UI_TERMS.rules}
          desc="نقش‌ها، مراحل و قدرت تیغ‌سالار."
          onClick={() => nav("/rules")}
          accent="stone"
        />
      </main>

      <AdSlot placement="menu-footer" />

      <section className="flex flex-wrap justify-center gap-2 pb-2">
        <Link to="/rules">
          <Button variant="ghost">{UI_TERMS.rules}</Button>
        </Link>
        <Button variant="ghost" onClick={() => nav("/profile")}>
          {UI_TERMS.profile}
        </Button>
        <Button variant="danger" onClick={logout}>
          خروج
        </Button>
      </section>

      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pb-4 text-xs text-muted">
        <Link to="/privacy" className="hover:text-text">
          {UI_TERMS.privacy}
        </Link>
        <span className="opacity-40">·</span>
        <Link to="/content-reserve" className="hover:text-text">
          {UI_TERMS.contentReserve}
        </Link>
        <span className="opacity-40">·</span>
        <a className="hover:text-text" href={PRODUCT.siteUrl} target="_blank" rel="noreferrer">
          ashgames.ir
        </a>
      </footer>
    </Page>
  );
}

function MenuCard({
  icon,
  title,
  desc,
  onClick,
  accent,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  accent: "gold" | "bronze" | "crimson" | "stone";
}) {
  const ring =
    accent === "gold"
      ? "hover:ring-gold/50"
      : accent === "bronze"
        ? "hover:ring-bronze/50"
        : accent === "crimson"
          ? "hover:ring-crimson/50"
          : "hover:ring-stone/50";
  return (
    <button
      onClick={onClick}
      className={`gold-edge focus-ring group flex flex-col items-center gap-2.5 rounded-2xl bg-surface/80 px-5 py-6 text-center ring-1 ring-transparent transition hover:-translate-y-1 hover:bg-surface ${ring}`}
    >
      <span className="transition duration-300 group-hover:scale-110">{icon}</span>
      <span className="text-lg font-black sm:text-xl">{title}</span>
      <span className="max-w-[16rem] text-sm leading-6 text-muted">{desc}</span>
    </button>
  );
}
