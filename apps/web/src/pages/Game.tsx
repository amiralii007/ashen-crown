import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  C2S,
  PHASE_META,
  ROLE_META,
  WORD_CATEGORIES,
  PRODUCT,
  UI_TERMS,
  WINNER_LABELS,
  type PlayerPublic,
} from "@ashen-crown/shared";
import { command } from "../lib/socket";
import { useGame } from "../store/gameStore";
import { Avatar } from "../components/Avatar";
import { Timer } from "../components/Timer";
import { RoleChip, RoleReveal } from "../components/RoleCard";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Input, Page } from "../components/ui";

export function Game() {
  const nav = useNavigate();
  const snapshot = useGame((s) => s.snapshot);
  const priv = useGame((s) => s.priv);
  const room = useGame((s) => s.room);
  const playerId = useGame((s) => s.playerId);
  const [roleAck, setRoleAck] = useState(false);

  const players = snapshot?.players ?? [];
  const me = players.find((p) => p.playerId === playerId);
  const isHost = room?.hostPlayerId === playerId;

  const phase = snapshot?.phase ?? "WAITING_ROOM";
  const meta = PHASE_META[phase];

  return (
    <Page className="max-w-none gap-0 overflow-x-hidden p-0 sm:p-0">
      {priv && phase === "ROLE_REVEAL" && !roleAck && <RoleReveal priv={priv} onDone={() => setRoleAck(true)} />}

      <header className="sticky top-0 z-20 border-b border-bronze/30 bg-bg/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:max-w-6xl sm:px-4 sm:py-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] text-muted sm:text-sm">
              {room?.settings.name ?? PRODUCT.defaultRoomNameFa}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="truncate text-sm font-bold sm:text-base">{meta.nameFa}</span>
              {snapshot?.topic && (
                <span className="max-w-[9rem] truncate rounded-md bg-gold/15 px-1.5 py-0.5 text-[10px] text-gold sm:max-w-none sm:rounded-full sm:px-2 sm:text-xs">
                  {UI_TERMS.category}: {snapshot.topic}
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Timer snapshot={snapshot} />
            {priv && <RoleChip role={priv.role} />}
            <button
              onClick={() => nav("/lobby")}
              className="focus-ring rounded-lg px-1.5 py-1 text-[11px] text-muted hover:text-text sm:px-2 sm:text-xs"
            >
              ← {UI_TERMS.lobby}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-3xl gap-3 px-3 py-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-6xl sm:gap-4 sm:px-4 sm:py-4 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-3 sm:space-y-4">
          <Card className="imperial-panel p-2.5 sm:p-3">
            <div className="mb-1.5 text-xs text-muted sm:mb-2 sm:text-sm">{UI_TERMS.playerSetup}</div>
            <div className="-mx-0.5 flex gap-1.5 overflow-x-auto px-0.5 pb-1 [scrollbar-width:thin] sm:gap-2">
              {players.map((p) => (
                <MiniPlayer key={p.playerId} p={p} isMe={p.playerId === playerId} active={p.playerId === room?.hostPlayerId} />
              ))}
            </div>
          </Card>

          <PhasePanel phase={phase} players={players} playerId={playerId ?? ""} priv={priv} isHost={isHost} nav={nav} />

          {(phase === "QUESTION_PHASE" || phase === "RESULT") && <Composer phase={phase} />}
        </div>

        <EventLog />
      </div>
      <span className="sr-only">{me?.displayName ?? ""}</span>
    </Page>
  );
}

function MiniPlayer({ p, isMe, active }: { p: PlayerPublic; isMe: boolean; active: boolean }) {
  return (
    <div
      className={
        "gold-edge flex w-[4.25rem] shrink-0 flex-col items-center gap-1 rounded-xl bg-surface2/40 p-1.5 sm:w-20 sm:p-2 " +
        (isMe ? "ring-1 ring-gold/50" : "")
      }
    >
      <Avatar avatarId={p.avatarId} accent={p.accent} size={34} offline={p.connection === "OFFLINE"} crown={active} />
      <div className="w-full truncate text-center text-[10px] sm:text-[11px]" title={p.displayName}>
        {p.displayName}
        {isMe ? " (شما)" : ""}
      </div>
    </div>
  );
}

function PhasePanel({
  phase,
  players,
  playerId,
  priv,
  isHost,
  nav,
}: {
  phase: string;
  players: PlayerPublic[];
  playerId: string;
  priv: ReturnType<typeof useGame.getState>["priv"];
  isHost: boolean;
  nav: ReturnType<typeof useNavigate>;
}) {
  switch (phase) {
    case "ROLE_REVEAL":
      return (
        <Notice
          icon="◈"
          title={PHASE_META.ROLE_REVEAL.nameFa}
          text="کارت هویت خود را ببینید. به‌زودی مرحلهٔ انتخاب نقشه آغاز می‌شود."
        />
      );
    case "WORD_SELECTION":
      if (priv?.role === "SIAHDEL") {
        // After random/manual select, show the word to سیه‌دل before sharing with هشیار.
        if (priv.word) return <LeaderWordConfirm priv={priv} />;
        return <WordSelector />;
      }
      if (priv?.role === "HOSHYAR") {
        return (
          <Notice
            icon="◈"
            title={`در انتظار ${ROLE_META.SIAHDEL.nameFa}`}
            text={`${ROLE_META.SIAHDEL.nameFa} ابتدا ${UI_TERMS.word} را می‌بیند و حفظ می‌کند؛ سپس نوبت شماست.`}
          />
        );
      }
      return (
        <Notice
          icon="◇"
          title={`${ROLE_META.SIAHDEL.nameFa} در حال انتخاب ${UI_TERMS.word} است…`}
          text={`کمی صبر کنید. ابتدا ${ROLE_META.SIAHDEL.nameFa} ${UI_TERMS.word} را می‌بیند؛ سپس ${ROLE_META.HOSHYAR.nameFa} نیز آگاه می‌شود.`}
        />
      );
    case "QUESTION_PHASE":
      return (
        <div className="space-y-3">
          {priv?.seesWord && priv.word && <SecretWordDossier priv={priv} />}
          <Notice
            icon="?"
            title={UI_TERMS.question}
            text={`نقش شما: ${priv ? ROLE_META[priv.role].nameFa : "—"} — ${
              priv?.seesWord
                ? `${UI_TERMS.word} را می‌دانید؛ اعضا را بدون افشا راهنمایی کنید.`
                : `سؤال بپرسید و با حدس، ${UI_TERMS.word} را کشف کنید.`
            }`}
          />
        </div>
      );
    case "WORD_RESOLVED":
      return (
        <Notice
          icon="◆"
          title={`${UI_TERMS.word} کشف شد!`}
          text={`${UI_TERMS.accusation} به‌زودی آغاز می‌شود.`}
          tone="gold"
        />
      );
    case "ACCUSATION_PHASE":
      return (
        <div className="space-y-3">
          {priv?.role === "BLADE_LORD" && <BladeLordRevealPanel players={players} playerId={playerId} />}
          {priv?.role !== "BLADE_LORD" && (
            <Notice
              icon="†"
              title={`نوبت ${ROLE_META.BLADE_LORD.nameFa}`}
              text={`اگر ${ROLE_META.BLADE_LORD.nameFa} مطمئن باشد می‌تواند پیش از ${UI_TERMS.voting} مُهر را بشکند و یک‌بار ${ROLE_META.HOSHYAR.nameFa} را حدس بزند.`}
            />
          )}
          <SuspectPicker
            players={players}
            playerId={playerId}
            title="به چه کسی اتهام می‌زنید؟"
            cta={UI_TERMS.accuse}
          />
        </div>
      );
    case "VOTING":
      return (
        <div className="space-y-3">
          {priv?.role === "BLADE_LORD" && <BladeLordRevealPanel players={players} playerId={playerId} />}
          <VotingPanel players={players} playerId={playerId} />
        </div>
      );
    case "RESULT":
      return <ResultPanel isHost={isHost} nav={nav} />;
    default:
      return <Notice icon="◇" title="آماده‌سازی…" text="در انتظار وضعیت سرور." />;
  }
}

function WordSelector() {
  const room = useGame((s) => s.room);
  const cats = room?.settings.categories?.length ? room.settings.categories : WORD_CATEGORIES;
  const [category, setCategory] = useState(cats[0] ?? "");
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const cats2 = useMemo(() => cats, [cats]);
  return (
    <Card className="imperial-panel space-y-3">
      <h3 className="font-display font-bold text-gold">
        انتخاب {UI_TERMS.category} و {UI_TERMS.word} ({ROLE_META.SIAHDEL.nameFa})
      </h3>
      <p className="text-xs text-muted">
        پس از ثبت، ابتدا خودتان {UI_TERMS.word} را می‌بینید؛ بعد از تأیید شما، {ROLE_META.HOSHYAR.nameFa} نیز می‌بیند.
      </p>
      <div className="flex flex-wrap gap-2">
        {cats2.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={
              "focus-ring rounded-lg px-3 py-1.5 text-sm ring-1 " +
              (category === c ? "bg-gold/20 text-gold ring-gold/50" : "bg-surface2/50 text-muted ring-white/10")
            }
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder={`${UI_TERMS.word} (اختیاری؛ خالی = تصادفی)`}
          maxLength={40}
          onFocus={scrollIntoViewOnFocus}
        />
        <Button
          variant="gold"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            command(C2S.WORD_SELECT, { category, word: word.trim() || undefined }, () => setBusy(false));
          }}
        >
          ثبت {UI_TERMS.word}
        </Button>
      </div>
    </Card>
  );
}

function LeaderWordConfirm({ priv }: { priv: NonNullable<ReturnType<typeof useGame.getState>["priv"]> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Card className="imperial-panel space-y-4 text-center">
      <div className="text-sm text-muted">فقط {ROLE_META.SIAHDEL.nameFa} این را ببیند</div>
      <SecretWordDossier priv={priv} />
      <p className="text-sm leading-6 text-muted">
        {UI_TERMS.word} را حفظ کنید. با تأیید، نوبت {ROLE_META.HOSHYAR.nameFa} برای دیدن {UI_TERMS.word} فرا می‌رسد و{" "}
        {UI_TERMS.question} آغاز می‌شود.
      </p>
      <Button
        variant="gold"
        className="w-full"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          command(C2S.WORD_CONFIRM, {}, () => setBusy(false));
        }}
      >
        حفظ کردم — اشتراک با {ROLE_META.HOSHYAR.nameFa}
      </Button>
    </Card>
  );
}

function SecretWordDossier({ priv }: { priv: NonNullable<ReturnType<typeof useGame.getState>["priv"]> }) {
  if (!priv.word) return null;
  return (
    <Card className="imperial-panel space-y-2 ring-1 ring-gold/35">
      <div className="text-center text-xs text-muted">{UI_TERMS.secretInfo} (محرمانه)</div>
      {priv.category && (
        <div className="text-center text-sm">
          <span className="text-muted">{UI_TERMS.category}: </span>
          <span className="font-bold text-gold">{priv.category}</span>
        </div>
      )}
      <div className="text-center font-display text-3xl font-black text-parchment">{priv.word}</div>
    </Card>
  );
}

function BladeLordRevealPanel({ players, playerId }: { players: PlayerPublic[]; playerId: string }) {
  const [target, setTarget] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Card className="imperial-panel space-y-3 ring-1 ring-crimson/40">
      <h3 className="font-bold text-crimson">{UI_TERMS.breakSeal} — {ROLE_META.BLADE_LORD.nameFa}</h3>
      <p className="text-sm text-muted">
        اگر مطمئنی، مُهر را بشکن و {ROLE_META.HOSHYAR.nameFa} را حدس بزن. حدس درست → پیمان‌شکنان؛ اشتباه →{" "}
        {ROLE_META.HOSHYAR.nameFa}. این کار {UI_TERMS.voting} را قطع می‌کند.
      </p>
      {!confirm ? (
        <Button variant="primary" className="w-full" onClick={() => setConfirm(true)}>
          {UI_TERMS.breakSeal} و حدس می‌زنم
        </Button>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {players
              .filter((p) => p.playerId !== playerId)
              .map((p) => (
                <button
                  key={p.playerId}
                  onClick={() => setTarget(p.playerId)}
                  className={
                    "focus-ring flex flex-col items-center gap-1 rounded-xl p-2 ring-1 transition " +
                    (target === p.playerId ? "bg-crimson/25 ring-crimson/70" : "bg-surface2/50 ring-white/10 hover:bg-surface2")
                  }
                >
                  <Avatar avatarId={p.avatarId} accent={p.accent} size={40} />
                  <span className="w-full truncate text-xs">{p.displayName}</span>
                </button>
              ))}
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => {
                setConfirm(false);
                setTarget(null);
              }}
            >
              انصراف
            </Button>
            <Button
              variant="gold"
              className="flex-1"
              disabled={!target || busy}
              onClick={() => {
                setBusy(true);
                command(C2S.SEAL_BREAK, { targetPlayerId: target }, () => setBusy(false));
              }}
            >
              ثبت حدس {ROLE_META.BLADE_LORD.nameFa}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

function SuspectPicker({
  players,
  playerId,
  title,
  cta,
}: {
  players: PlayerPublic[];
  playerId: string;
  title: string;
  cta: string;
}) {
  const [target, setTarget] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  return (
    <Card className="imperial-panel space-y-3">
      <h3 className="font-bold">{title}</h3>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {players
          .filter((p) => p.playerId !== playerId)
          .map((p) => (
            <button
              key={p.playerId}
              onClick={() => setTarget(p.playerId)}
              className={
                "focus-ring flex flex-col items-center gap-1 rounded-xl p-2 ring-1 transition " +
                (target === p.playerId ? "bg-danger/20 ring-danger/60" : "bg-surface2/50 ring-white/10 hover:bg-surface2")
              }
            >
              <Avatar avatarId={p.avatarId} accent={p.accent} size={40} />
              <span className="w-full truncate text-xs">{p.displayName}</span>
            </button>
          ))}
      </div>
      <Button
        variant="danger"
        disabled={!target || submitted}
        onClick={() => command(C2S.ACCUSATION_SUBMIT, { targetPlayerId: target }, () => setSubmitted(true))}
      >
        {submitted ? "ثبت شد ✓" : cta}
      </Button>
    </Card>
  );
}

function VotingPanel({ players, playerId }: { players: PlayerPublic[]; playerId: string }) {
  const snapshot = useGame((s) => s.snapshot);
  const [target, setTarget] = useState<string | null>(null);
  return (
    <Card className="imperial-panel space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">
          {UI_TERMS.voting}: چه کسی {ROLE_META.HOSHYAR.nameFa} است؟
        </h3>
        <span className="tnum text-sm text-gold">
          {snapshot?.votesCast ?? 0}/{snapshot?.eligibleVoters ?? 0} رأی
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {players
          .filter((p) => p.playerId !== playerId)
          .map((p) => (
            <button
              key={p.playerId}
              onClick={() => setTarget(p.playerId)}
              className={
                "focus-ring flex flex-col items-center gap-1 rounded-xl p-2 ring-1 transition " +
                (target === p.playerId ? "bg-gold/20 ring-gold/60" : "bg-surface2/50 ring-white/10 hover:bg-surface2")
              }
            >
              <Avatar avatarId={p.avatarId} accent={p.accent} size={40} />
              <span className="w-full truncate text-xs">{p.displayName}</span>
            </button>
          ))}
      </div>
      <Button variant="primary" disabled={!target} onClick={() => command(C2S.VOTE_SUBMIT, { targetPlayerId: target })}>
        {UI_TERMS.castVote}
      </Button>
      <p className="text-xs text-muted">رأی‌ها تا پایان مرحله مخفی می‌مانند و فقط تعداد کل نمایش داده می‌شود.</p>
    </Card>
  );
}

function ResultPanel({ isHost, nav }: { isHost: boolean; nav: ReturnType<typeof useNavigate> }) {
  const result = useGame((s) => s.result);
  if (!result) return <Notice icon="◇" title="در انتظار نتیجه…" text="سرور در حال محاسبه است." />;
  // Explicit side → crown line (never fall back to هشیار win copy for other sides).
  const side = result.winnerSide;
  const winner =
    side === "OATHBREAKER"
      ? WINNER_LABELS.OATHBREAKER
      : side === "NONE"
        ? WINNER_LABELS.NONE
        : WINNER_LABELS.HOSHYAR;
  const sigil = side === "HOSHYAR" ? "◈" : side === "OATHBREAKER" ? "✦" : "◇";
  return (
    <Card className="imperial-panel space-y-4 text-center">
      <div className="font-display text-4xl text-gold" aria-hidden>
        {sigil}
      </div>
      <h3 className="font-display text-xl font-black text-gold">{winner.titleFa}</h3>
      <p className="text-sm text-muted">{winner.shortFa}</p>
      <div className="rounded-xl border border-bronze/30 bg-surface2/60 p-3">
        <div className="text-sm text-muted">{UI_TERMS.word}</div>
        <div className="text-2xl font-black text-parchment">{result.word}</div>
        <div className="text-sm text-muted">
          {UI_TERMS.category}: {result.category}
        </div>
      </div>
      <p className="text-sm text-text">{result.messageFa}</p>
      <div className="grid grid-cols-2 gap-2 text-right text-sm sm:grid-cols-4">
        {Object.entries(result.roles).map(([pid, role]) => {
          const p = useGame.getState().room?.players.find((x) => x.playerId === pid);
          return (
            <div key={pid} className="gold-edge rounded-lg bg-surface2/50 p-2">
              <div className="truncate">{p?.displayName ?? "—"}</div>
              <div className="font-bold text-gold">{ROLE_META[role].nameFa}</div>
              {typeof result.votes[pid] === "number" && <div className="text-xs text-muted">{result.votes[pid]} رأی</div>}
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        {isHost && (
          <Button variant="gold" onClick={() => command(C2S.GAME_START, { nextRound: true })}>
            {UI_TERMS.nextRound}
          </Button>
        )}
        <Button variant="ghost" onClick={() => nav("/lobby")}>
          {UI_TERMS.back} — {UI_TERMS.lobby}
        </Button>
      </div>
    </Card>
  );
}

function Composer({ phase }: { phase: string }) {
  const [tab, setTab] = useState<"Q" | "G" | "C">(phase === "QUESTION_PHASE" ? "Q" : "C");
  const [text, setText] = useState("");
  function send() {
    const t = text.trim();
    if (!t) return;
    if (tab === "Q") command(C2S.QUESTION_SUBMIT, { text: t });
    else if (tab === "G") command(C2S.GUESS_SUBMIT, { text: t });
    else command(C2S.CHAT_SEND, { text: t });
    setText("");
  }
  return (
    <div className="sticky bottom-0 z-20 -mx-3 bg-gradient-to-t from-bg via-bg/95 to-transparent px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-none sm:p-0">
      <Card className="imperial-panel flex w-full flex-col gap-2 p-2.5 sm:p-3">
        <div className="flex flex-wrap gap-1 text-xs sm:text-sm">
          {phase === "QUESTION_PHASE" && (
            <>
              <TabBtn active={tab === "Q"} onClick={() => setTab("Q")}>
                {UI_TERMS.question}
              </TabBtn>
              <TabBtn active={tab === "G"} onClick={() => setTab("G")}>
                {UI_TERMS.guess} {UI_TERMS.word}
              </TabBtn>
            </>
          )}
          <TabBtn active={tab === "C"} onClick={() => setTab("C")}>
            گفت‌وگو
          </TabBtn>
        </div>
        <div className="flex gap-2">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            onFocus={scrollIntoViewOnFocus}
            className="min-w-0 py-2.5 text-sm sm:py-3.5 sm:text-base"
            placeholder={
              tab === "G"
                ? `حدس ${UI_TERMS.word} را بنویسید…`
                : tab === "Q"
                  ? "سؤال خود را بپرسید…"
                  : "پیام…"
            }
            maxLength={200}
          />
          <Button variant="subtle" className="shrink-0 px-3 py-2.5 text-sm sm:px-5 sm:py-3" onClick={send}>
            ارسال
          </Button>
        </div>
      </Card>
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={"focus-ring rounded-lg px-3 py-1 " + (active ? "bg-gold/20 text-gold" : "text-muted hover:text-text")}
    >
      {children}
    </button>
  );
}

function EventLogMessages({ recent }: { recent: ChatLike[] }) {
  return (
    <div className="flex-1 space-y-2 overflow-y-auto text-sm">
      {recent.length === 0 && <div className="text-muted">هنوز رویدادی ثبت نشده.</div>}
      {recent.map((m) => (
        <div key={m.id} className="rounded-lg bg-surface2/40 p-2">
          <span className="text-gold">{m.displayName}: </span>
          {m.kind === "QUESTION" && (
            <span className="mr-1 text-xs text-parchment">
              [{m.text.startsWith("حدس") ? UI_TERMS.guess : UI_TERMS.question}]
            </span>
          )}
          <span className="break-words">{m.text}</span>
        </div>
      ))}
    </div>
  );
}

type ChatLike = { id: string; displayName: string; kind: string; text: string };

function EventLog() {
  const room = useGame((s) => s.room);
  const recent = (room?.messages ?? []).slice(-60);

  return (
    <>
      <details className="group lg:hidden">
        <summary className="gold-edge focus-ring flex cursor-pointer list-none items-center justify-between rounded-xl bg-surface/90 px-3 py-2.5 text-sm font-bold [&::-webkit-details-marker]:hidden">
          <span>تاریخچهٔ رویدادها ({recent.length})</span>
          <span className="text-xs font-normal text-muted group-open:hidden">نمایش</span>
          <span className="hidden text-xs font-normal text-muted group-open:inline">بستن</span>
        </summary>
        <Card className="imperial-panel mt-2 flex max-h-[36vh] flex-col p-2.5">
          <EventLogMessages recent={recent} />
        </Card>
      </details>
      <Card className="imperial-panel hidden h-full max-h-[70vh] flex-col p-3 lg:flex">
        <h3 className="mb-2 font-bold">تاریخچهٔ رویدادها</h3>
        <EventLogMessages recent={recent} />
      </Card>
    </>
  );
}

function Notice({
  icon,
  title,
  text,
  tone = "violet",
}: {
  icon: string;
  title: string;
  text: string;
  tone?: "violet" | "cyan" | "gold";
}) {
  const ring = tone === "gold" ? "ring-gold/40" : tone === "cyan" ? "ring-parchment/40" : "ring-bronze/30";
  return (
    <Card className={"imperial-panel space-y-1 p-3 text-center sm:p-5 " + ring + (tone !== "violet" ? " ring-1" : "")}>
      <div className="font-display text-3xl text-gold sm:text-5xl" aria-hidden>
        {icon}
      </div>
      <div className="text-base font-bold sm:text-lg">{title}</div>
      <div className="text-xs leading-6 text-muted sm:text-sm">{text}</div>
    </Card>
  );
}