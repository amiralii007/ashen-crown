import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ROLE_META,
  WORD_CATEGORIES,
  PRODUCT,
  UI_TERMS,
  WINNER_LABELS,
  type Difficulty,
  type Role,
} from "@ashen-crown/shared";
import { OFFLINE_CATEGORIES } from "../data/offlineWords";
import { useOffline } from "../store/offlineStore";
import { roleColors } from "../theme/ashen-crown-tokens";
import { scrollIntoViewOnFocus } from "../lib/scrollIntoViewOnFocus";
import { Button, Card, Field, Input, Page } from "../components/ui";
import { RoleIdentityBlock } from "../components/RolePortrait";

const ROLE_SIGIL: Record<Role, string> = {
  SIAHDEL: "◆",
  HOSHYAR: "◈",
  OATHBREAKER: "✦",
  BLADE_LORD: "†",
};

export function Offline() {
  const step = useOffline((s) => s.step);
  return (
    <Page className="items-stretch justify-center">
      {step === "setup" && <SetupView />}
      {step === "reveal" && <RevealView />}
      {step === "leaderWord" && <LeaderWordView />}
      {step === "leaderKnow" && <LeaderKnowView />}
      {step === "eyePeek" && <EyePeekView />}
      {step === "handToLeader" && <HandToLeaderView />}
      {(step === "question") && <QuestionView />}
      {step === "sealChance" && <SealChanceView />}
      {step === "accusation" && <NominateView mode="accusation" />}
      {step === "voting" && <NominateView mode="voting" />}
      {step === "result" && <ResultView />}
    </Page>
  );
}

function SetupView() {
  const nav = useNavigate();
  const setup = useOffline((s) => s.setup);
  const [count, setCount] = useState(6);
  const [names, setNames] = useState<string[]>(Array.from({ length: 8 }, () => ""));
  const [categories, setCategories] = useState<string[]>([OFFLINE_CATEGORIES[0]!]);
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");

  function start() {
    const list = names.slice(0, count).map((n, i) => n.trim() || `عضو ${i + 1}`);
    setup({ names: list, categories, difficulty });
  }

  return (
    <Card className="imperial-panel mx-auto w-full max-w-lg space-y-4">
      <div className="text-center">
        <div className="font-display text-4xl text-gold" aria-hidden>
          ◈
        </div>
        <h1 className="mt-1 font-display text-2xl font-black text-gold">{UI_TERMS.playOffline}</h1>
        <p className="text-sm text-muted">
          {PRODUCT.guestSubtitleFa} — بدون اینترنت، دور یک حلقه. هر نفر نوبت خود هویت و {UI_TERMS.secretInfo} را می‌بیند.
        </p>
      </div>

      <button onClick={() => nav("/menu")} className="focus-ring text-sm text-muted hover:text-text">
        ← {UI_TERMS.menu}
      </button>

      <Field label={`تعداد اعضا: ${count}`}>
        <input
          type="range"
          min={4}
          max={8}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-full accent-gold"
        />
      </Field>

      <div className="space-y-2">
        <span className="text-sm text-muted">نام اعضا (اختیاری)</span>
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: count }).map((_, i) => (
            <Input
              key={i}
              value={names[i]}
              onChange={(e) => setNames((n) => n.map((v, j) => (j === i ? e.target.value : v)))}
              placeholder={`عضو ${i + 1}`}
              maxLength={20}
              onFocus={scrollIntoViewOnFocus}
            />
          ))}
        </div>
      </div>

      <Field label="سطح دشواری">
        <div className="flex gap-2">
          {(["EASY", "MEDIUM", "HARD"] as const).map((d) => (
            <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(d)}>
              {d === "EASY" ? "آسان" : d === "MEDIUM" ? "متوسط" : "سخت"}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label={UI_TERMS.category}>
        <div className="flex flex-wrap gap-2">
          {WORD_CATEGORIES.map((c) => {
            const on = categories.includes(c);
            return (
              <Chip key={c} active={on} onClick={() => setCategories(on ? categories.filter((x) => x !== c) : [...categories, c])}>
                {c}
              </Chip>
            );
          })}
        </div>
      </Field>

      <Button className="w-full" disabled={categories.length === 0} onClick={start}>
        {UI_TERMS.startGame} — {UI_TERMS.roleAssignment}
      </Button>
    </Card>
  );
}

function PassGate({
  toName,
  hint,
  sigil = "◈",
  cta = `${UI_TERMS.ready} — هویت را نشان بده`,
  onReady,
}: {
  toName: string;
  hint: string;
  sigil?: string;
  cta?: string;
  onReady: () => void;
}) {
  return (
    <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-4 py-10 text-center">
      <div className="animate-float font-display text-6xl text-gold" aria-hidden>
        {sigil}
      </div>
      <div>
        <div className="text-sm text-muted">گوشی را بدهید به</div>
        <div className="font-display text-3xl font-black text-gold">{toName}</div>
      </div>
      <p className="text-sm text-muted">{hint}</p>
      <Button className="w-full" onClick={onReady}>
        {cta}
      </Button>
    </Card>
  );
}

function RevealView() {
  const players = useOffline((s) => s.players);
  const revealIndex = useOffline((s) => s.revealIndex);
  const confirmRoleSeen = useOffline((s) => s.confirmRoleSeen);
  const [showing, setShowing] = useState(false);
  const player = players[revealIndex];
  if (!player) return null;

  const color = roleColors[player.role];

  if (!showing) {
    return (
      <PassGate
        toName={player.name}
        hint={`نوبت ${revealIndex + 1} از ${players.length}. مطمئن شوید فقط ${player.name} صفحه را می‌بیند.`}
        onReady={() => setShowing(true)}
      />
    );
  }

  return (
    <Card className="gold-edge imperial-panel mx-auto w-full max-w-sm space-y-5 py-6 text-center">
      <div className="text-sm text-muted" style={{ color }}>
        {player.name} · هویت شما
      </div>
      <RoleIdentityBlock role={player.role} portraitSize={140} />
      <Button
        className="w-full"
        onClick={() => {
          setShowing(false);
          confirmRoleSeen();
        }}
      >
        متوجه شدم — گوشی را به نفر بعد بده
      </Button>
    </Card>
  );
}

function LeaderWordView() {
  const players = useOffline((s) => s.players);
  const categories = useOffline((s) => s.categories);
  const setWord = useOffline((s) => s.setWord);
  const leader = players.find((p) => p.role === "SIAHDEL")!;
  const [armed, setArmed] = useState(false);
  const [cat, setCat] = useState(categories[0] ?? OFFLINE_CATEGORIES[0]!);
  const [word, setWordInput] = useState("");

  if (!armed) {
    return (
      <PassGate
        sigil="◆"
        toName={leader.name}
        hint={`گوشی فقط در دست ${ROLE_META.SIAHDEL.nameFa} است. موضوع و ${UI_TERMS.word} محرمانه را انتخاب می‌کند؛ هنوز وسط میز نگذارید.`}
        cta={`من ${ROLE_META.SIAHDEL.nameFa} هستم — تعیین ${UI_TERMS.word}`}
        onReady={() => setArmed(true)}
      />
    );
  }

  return (
    <Card className="imperial-panel mx-auto w-full max-w-md space-y-4">
      <h2 className="text-center font-display text-xl font-black text-gold">
        انتخاب {UI_TERMS.category} و {UI_TERMS.word} ({ROLE_META.SIAHDEL.nameFa})
      </h2>
      <p className="text-center text-xs text-muted">
        بعد از ثبت، گوشی را <b className="text-text">وسط میز</b> بگذارید. {ROLE_META.SIAHDEL.nameFa} و{" "}
        {ROLE_META.HOSHYAR.nameFa} هم‌زمان چشم باز نکنند.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </Chip>
        ))}
      </div>
      <Field
        label={`${UI_TERMS.word} (اختیاری؛ خالی = تصادفی)`}
        hint="می‌توانید واژهٔ دلخواه بنویسید یا بگذارید تصادفی انتخاب شود."
      >
        <Input
          value={word}
          onChange={(e) => setWordInput(e.target.value)}
          placeholder="مثلاً: شیر"
          maxLength={40}
          onFocus={scrollIntoViewOnFocus}
        />
      </Field>
      <Button className="w-full" onClick={() => setWord(cat, word.trim() || null)}>
        ثبت {UI_TERMS.word}
      </Button>
    </Card>
  );
}

/** سیه‌دل alone sees the chosen/random word, then phone goes to center for هشیار. */
function LeaderKnowView() {
  const word = useOffline((s) => s.word);
  const category = useOffline((s) => s.category);
  const leaderKnowsWord = useOffline((s) => s.leaderKnowsWord);

  return (
    <Card className="imperial-panel mx-auto w-full max-w-md space-y-4 py-8 text-center">
      <div className="text-sm text-muted">فقط {ROLE_META.SIAHDEL.nameFa} این صفحه را ببیند</div>
      <h2 className="font-display text-xl font-black text-gold">
        {UI_TERMS.secretInfo} برای شما
      </h2>
      <div className="rounded-xl border border-gold/35 bg-surface2/80 px-4 py-5">
        <div className="text-xs text-muted">{UI_TERMS.category}</div>
        <div className="mt-1 font-bold text-gold">{category}</div>
        <div className="mt-4 text-xs text-muted">{UI_TERMS.word}</div>
        <div className="mt-1 font-display text-4xl font-black text-parchment">{word}</div>
      </div>
      <p className="text-sm leading-6 text-muted">
        این {UI_TERMS.word} را به‌خاطر بسپارید. بعد گوشی را وسط میز بگذارید تا{" "}
        {ROLE_META.HOSHYAR.nameFa} به‌تنهایی ببیند.
      </p>
      <Button className="w-full" variant="gold" onClick={leaderKnowsWord}>
        حفظ کردم — گوشی وسط میز برای {ROLE_META.HOSHYAR.nameFa}
      </Button>
    </Card>
  );
}

const HOSHYAR_PEEK_SEC = 15;
const EYES_CLOSE_LEAD_SEC = 5;

type PeekPhase = "place" | "closing" | "peek" | "covered";

function EyePeekView() {
  const word = useOffline((s) => s.word);
  const category = useOffline((s) => s.category);
  const zirakConfirmed = useOffline((s) => s.zirakConfirmed);
  const [phase, setPhase] = useState<PeekPhase>("place");
  const [remain, setRemain] = useState(EYES_CLOSE_LEAD_SEC);

  useEffect(() => {
    if (phase !== "closing" && phase !== "peek") return;
    if (remain <= 0) {
      if (phase === "closing") {
        setPhase("peek");
        setRemain(HOSHYAR_PEEK_SEC);
      } else {
        setPhase("covered");
      }
      return;
    }
    const id = setTimeout(() => setRemain((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, remain]);

  if (phase === "place") {
    return (
      <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-4 py-10 text-center">
        <div className="font-display text-5xl text-gold" aria-hidden>
          ◈
        </div>
        <h2 className="font-display text-xl font-black">گوشی وسط میز</h2>
        <ol className="space-y-2 px-2 text-right text-sm leading-7 text-muted">
          <li>
            ۱. {ROLE_META.SIAHDEL.nameFa} گوشی را <b className="text-text">وسط حلقه</b> بگذارد و کنار برود.
          </li>
          <li>
            ۲. <b className="text-text">همه</b> (از جمله {ROLE_META.SIAHDEL.nameFa}) چشم ببندند.
          </li>
          <li>
            ۳. فقط <b className="text-parchment">{ROLE_META.HOSHYAR.nameFa}</b> چشم باز کند و {UI_TERMS.word} را ببیند — کسی
            نباید ببیند چه کسی نگاه می‌کند.
          </li>
          <li>۴. بعد از ۱۵ ثانیه صفحه می‌پوشد؛ یا {ROLE_META.SIAHDEL.nameFa} زودتر اعلام کند و زمان را رد کند.</li>
        </ol>
        <Button
          className="w-full"
          onClick={() => {
            setRemain(EYES_CLOSE_LEAD_SEC);
            setPhase("closing");
          }}
        >
          گوشی وسط است — شروع آیین (چشم‌ها بسته)
        </Button>
      </Card>
    );
  }

  if (phase === "closing") {
    return (
      <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-4 py-12 text-center">
        <div className="font-display text-5xl text-muted" aria-hidden>
          ◇
        </div>
        <h2 className="font-display text-xl font-black">همه چشم ببندید</h2>
        <p className="text-sm text-muted">
          {ROLE_META.SIAHDEL.nameFa} هم چشم ببندد. {ROLE_META.HOSHYAR.nameFa} هنوز نگاه نکند تا شمارش تمام شود.
        </p>
        <div className="tnum text-5xl font-black text-gold" dir="ltr">
          {remain}
        </div>
      </Card>
    );
  }

  if (phase === "peek") {
    return (
      <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-4 py-10 text-center">
        <p className="text-sm text-muted">
          فقط {ROLE_META.HOSHYAR.nameFa} نگاه کند · بقیه چشم‌بسته
        </p>
        <div className="text-sm text-muted">{UI_TERMS.category}</div>
        <div className="text-lg font-bold text-gold">{category}</div>
        <div className="text-4xl font-black text-parchment">{word}</div>
        <div className="tnum text-3xl font-black text-gold" dir="ltr">
          {remain}
        </div>
        <p className="text-xs text-muted">
          اگر {UI_TERMS.word} ساده بود و {ROLE_META.SIAHDEL.nameFa} اعلام کرد چشم ببندید، می‌تواند زمان را رد کند.
        </p>
        <Button variant="ghost" className="w-full text-sm" onClick={() => setPhase("covered")}>
          {ROLE_META.HOSHYAR.nameFa} چشم بست — {ROLE_META.SIAHDEL.nameFa} زمان را رد می‌کند
        </Button>
      </Card>
    );
  }

  return (
    <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-4 py-10 text-center">
      <div className="font-display text-5xl text-muted" aria-hidden>
        ◇
      </div>
      <h2 className="font-display text-xl font-black">چشم‌ها بسته بمانند</h2>
      <p className="text-sm leading-7 text-muted">
        {ROLE_META.HOSHYAR.nameFa} دوباره چشم ببندد. حالا فقط <b className="text-gold">{ROLE_META.SIAHDEL.nameFa}</b> چشم
        باز کند، گوشی را از وسط میز بردارد، و دکمه را بزند.
      </p>
      <Button className="w-full" variant="gold" onClick={zirakConfirmed}>
        {ROLE_META.SIAHDEL.nameFa} گوشی را برداشت — آمادهٔ {UI_TERMS.question}
      </Button>
    </Card>
  );
}

function HandToLeaderView() {
  const players = useOffline((s) => s.players);
  const divStartsRound = useOffline((s) => s.divStartsRound);
  const leader = players.find((p) => p.role === "SIAHDEL");
  if (!leader) return null;

  return (
    <PassGate
      sigil="◆"
      toName={leader.name}
      hint={`فقط ${ROLE_META.SIAHDEL.nameFa} گوشی را در دست دارد. وقتی آماده شد، زمان‌سنج ${UI_TERMS.question} آغاز می‌شود.`}
      cta={`${ROLE_META.SIAHDEL.nameFa} آماده است — شروع زمان‌سنج`}
      onReady={() => divStartsRound()}
    />
  );
}

function SealChanceView() {
  const players = useOffline((s) => s.players);
  const skipSeal = useOffline((s) => s.skipSeal);
  const sealGuess = useOffline((s) => s.sealGuess);
  const [mode, setMode] = useState<"ask" | "pick">("ask");

  if (mode === "ask") {
    return (
      <Card className="imperial-panel mx-auto w-full max-w-md space-y-4 text-center">
        <div className="font-display text-5xl text-crimson" aria-hidden>
          †
        </div>
        <h2 className="font-display text-xl font-black text-crimson">نوبت {ROLE_META.BLADE_LORD.nameFa}</h2>
        <p className="text-sm leading-7 text-muted">
          اگر {ROLE_META.BLADE_LORD.nameFa} مطمئن است، گوشی را بگیرد، مُهر را بشکند و یک‌بار {ROLE_META.HOSHYAR.nameFa} را
          حدس بزند. حدس درست = پیمان‌شکنان؛ اشتباه = {ROLE_META.HOSHYAR.nameFa}. وگرنه {UI_TERMS.voting} عادی ادامه می‌یابد.
        </p>
        <Button className="w-full" variant="primary" onClick={() => setMode("pick")}>
          {UI_TERMS.breakSeal}
        </Button>
        <Button className="w-full" variant="ghost" onClick={skipSeal}>
          بدون {ROLE_META.BLADE_LORD.nameFa} — ادامه به {UI_TERMS.voting}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="imperial-panel mx-auto w-full max-w-md space-y-4">
      <h2 className="text-center font-display text-xl font-black text-crimson">
        حدس {ROLE_META.BLADE_LORD.nameFa}: چه کسی {ROLE_META.HOSHYAR.nameFa} است؟
      </h2>
      <p className="text-center text-xs text-muted">فقط {ROLE_META.BLADE_LORD.nameFa} این صفحه را ببیند و انتخاب کند.</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {players.map((p) => (
          <button
            key={p.index}
            onClick={() => sealGuess(p.index)}
            className="gold-edge focus-ring flex flex-col items-center gap-1 rounded-xl bg-surface2/50 p-3 ring-1 ring-white/10 transition hover:bg-surface2"
          >
            <span className="font-display text-2xl text-gold" aria-hidden>
              ◈
            </span>
            <span className="w-full truncate text-xs">{p.name}</span>
          </button>
        ))}
      </div>
      <Button variant="ghost" className="w-full" onClick={() => setMode("ask")}>
        {UI_TERMS.back}
      </Button>
    </Card>
  );
}

function QuestionView() {
  const category = useOffline((s) => s.category);
  const wordFound = useOffline((s) => s.wordFound);
  const timeUp = useOffline((s) => s.timeUp);
  const [seconds, setSeconds] = useState(300);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  return (
    <Card className="imperial-panel mx-auto flex w-full max-w-md flex-col items-center gap-5 py-8 text-center">
      <div className="text-sm text-muted">
        گوشی در دست {ROLE_META.SIAHDEL.nameFa} · زمان‌سنج {UI_TERMS.question}
      </div>
      <div className="font-display text-3xl font-black text-gold">{category}</div>
      <p className="text-sm text-muted">
        بقیه چشم باز کنند. اعضا سؤال می‌پرسند و {ROLE_META.SIAHDEL.nameFa} پاسخ می‌دهد. {UI_TERMS.word} روی صفحه نیست.
      </p>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setSeconds((s) => Math.max(0, s - 30))}
          className="focus-ring rounded-lg bg-surface2 px-3 py-2 text-sm"
        >
          −۳۰
        </button>
        <div className="tnum w-28 text-center text-4xl font-black text-parchment" dir="ltr">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
        </div>
        <button onClick={() => setSeconds((s) => s + 30)} className="focus-ring rounded-lg bg-surface2 px-3 py-2 text-sm">
          +۳۰
        </button>
      </div>

      <div className="flex w-full flex-col gap-2">
        <Button variant="gold" onClick={wordFound}>
          {UI_TERMS.word} کشف شد → {UI_TERMS.voting}
        </Button>
        <Button variant="danger" onClick={timeUp}>
          زمان تمام شد ({UI_TERMS.word} کشف نشد)
        </Button>
      </div>
    </Card>
  );
}

function NominateView({ mode }: { mode: "accusation" | "voting" }) {
  const players = useOffline((s) => s.players);
  const passIndex = useOffline((s) => s.passIndex);
  const submitVote = useOffline((s) => s.submitVote);
  const [armed, setArmed] = useState(false);
  const current = players[passIndex];
  if (!current) return null;

  const isVote = mode === "voting" || mode === "accusation";

  if (!armed) {
    return (
      <PassGate
        sigil="✦"
        toName={current.name}
        hint={`گوشی را به ${current.name} بدهید تا در مخفیگی ${UI_TERMS.castVote}: چه کسی ${ROLE_META.HOSHYAR.nameFa} است؟`}
        cta={`نوبت ${current.name} — ${UI_TERMS.voting}`}
        onReady={() => setArmed(true)}
      />
    );
  }

  function pick(targetIndex: number) {
    setArmed(false);
    if (isVote) submitVote(targetIndex);
  }

  return (
    <Card className="imperial-panel mx-auto w-full max-w-md space-y-4">
      <h2 className="text-center font-display text-xl font-black">
        چه کسی {ROLE_META.HOSHYAR.nameFa} است؟
      </h2>
      <p className="text-center text-sm text-muted">
        {current.name} {UI_TERMS.castVote} مخفی می‌دهد…
      </p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {players
          .filter((p) => p.index !== current.index)
          .map((p) => (
            <button
              key={p.index}
              onClick={() => pick(p.index)}
              className="gold-edge focus-ring flex flex-col items-center gap-1 rounded-xl bg-surface2/50 p-3 ring-1 ring-white/10 transition hover:bg-surface2"
            >
              <span className="font-display text-2xl text-gold" aria-hidden>
                ◈
              </span>
              <span className="w-full truncate text-xs">{p.name}</span>
            </button>
          ))}
      </div>
    </Card>
  );
}

function ResultView() {
  const players = useOffline((s) => s.players);
  const result = useOffline((s) => s.result);
  const playAgain = useOffline((s) => s.playAgain);
  const reset = useOffline((s) => s.reset);
  const nav = useNavigate();
  if (!result) return null;

  const side = result.winnerSide;
  const winner =
    side === "OATHBREAKER"
      ? WINNER_LABELS.OATHBREAKER
      : side === "NONE"
        ? WINNER_LABELS.NONE
        : WINNER_LABELS.HOSHYAR;
  const sigil = side === "HOSHYAR" ? "◈" : side === "OATHBREAKER" ? "✦" : "◇";

  return (
    <Card className="imperial-panel mx-auto w-full max-w-md space-y-4 text-center">
      <div className="font-display text-6xl text-gold" aria-hidden>
        {sigil}
      </div>
      <h2 className="font-display text-2xl font-black text-gold">{winner.titleFa}</h2>
      <p className="text-sm text-muted">{winner.shortFa}</p>
      <div className="rounded-xl border border-bronze/30 bg-surface2/60 p-3">
        <div className="text-sm text-muted">{UI_TERMS.word}</div>
        <div className="text-2xl font-black text-parchment">{result.word}</div>
        <div className="text-sm text-muted">
          {UI_TERMS.category}: {result.category}
        </div>
      </div>
      <p className="text-sm">{result.messageFa}</p>

      <div className="grid grid-cols-2 gap-2 text-right text-sm sm:grid-cols-3">
        {players.map((p) => (
          <div key={p.index} className="gold-edge rounded-lg bg-surface2/50 p-2">
            <div className="truncate">{p.name}</div>
            <div className="font-bold" style={{ color: roleColors[p.role] }}>
              {ROLE_META[p.role].nameFa}
            </div>
            {typeof result.tally[String(p.index)] === "number" && (
              <div className="text-xs text-muted">{result.tally[String(p.index)]} رأی</div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Button variant="gold" onClick={playAgain}>
          {UI_TERMS.restart}
        </Button>
        <Button variant="ghost" onClick={reset}>
          {UI_TERMS.settings} جدید
        </Button>
        <Button variant="subtle" onClick={() => nav("/menu")}>
          {UI_TERMS.menu}
        </Button>
      </div>
    </Card>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={
        "focus-ring rounded-lg px-3 py-1.5 text-sm ring-1 transition " +
        (active ? "bg-gold/20 text-gold ring-gold/50" : "bg-surface2/50 text-muted ring-white/10 hover:bg-surface2")
      }
    >
      {children}
    </button>
  );
}