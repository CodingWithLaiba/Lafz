import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import confetti from "canvas-confetti";
import Board from "./components/Board";
import Keyboard from "./components/Keyboard";
import HowToPlay from "./components/HowToPlay";
import StatsModal from "./components/StatsModal";
import { ALL_LETTERS } from "./data/keys";
import { MAX_TRIES, useGame, WORD_LENGTH } from "./hooks/useGames";
import { getDayIndex } from "./utils/dailyWord";
import { evaluateGuess } from "./utils/evaluateGuess";
import type { TileState } from "./utils/evaluateGuess";
import { buildShareText, shareResult } from "./utils/share";
import { displayStreak } from "./utils/stats";

const RANK: Record<TileState, number> = { absent: 1, present: 2, correct: 3 };

export default function App() {
  const game = useGame() as ReturnType<typeof useGame> &
    Pick<ComponentProps<typeof StatsModal>, "stats">;
  const {
    mode,
    answer,
    guesses,
    current,
    status,
    stats,
    addLetter,
    removeLetter,
    submit,
    newPractice,
    goPractice,
    goDaily,
    resetToday,
  } = game;
  const [shake, setShake] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [toast, setToast] = useState("");
  const [showHelp, setShowHelp] = useState(() => {
    try {
      return !localStorage.getItem("lafz-seen");
    } catch {
      return false;
    }
  });

  const closeHelp = () => {
    setShowHelp(false);
    try {
      localStorage.setItem("lafz-seen", "1");
    } catch {
      /* ignore */
    }
  };
  const prev = useRef({ mode, len: guesses.length });

  const canShare = mode === "daily" && status !== "playing";

  const handleEnter = useCallback(() => {
    if (status === "playing" && Array.from(current).length < WORD_LENGTH) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    submit();
  }, [status, current, submit]);

  const handleShare = async () => {
    const text = buildShareText(
      guesses,
      answer,
      getDayIndex(),
      status === "won",
      MAX_TRIES,
      window.location.origin,
    );
    const result = await shareResult(text);
    if (result === "copied") {
      setToast("کاپی ہو گیا");
      setTimeout(() => setToast(""), 2000);
    }
  };

  // Best known state per letter, used to colour the keyboard
  const letterStates: Record<string, TileState> = {};
  guesses.forEach((g) => {
    const states = evaluateGuess(g, answer);
    Array.from(g).forEach((ch, i) => {
      const p = letterStates[ch];
      if (!p || RANK[states[i]] > RANK[p]) letterStates[ch] = states[i];
    });
  });

  // Confetti and the stats popup, only right after a real finishing guess
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const justFinished =
      status !== "playing" &&
      prev.current.mode === mode &&
      guesses.length === prev.current.len + 1;
    if (justFinished) {
      if (status === "won") {
        timers.push(
          setTimeout(() => {
            confetti({
              particleCount: 140,
              spread: 85,
              origin: { y: 0.6 },
              colors: ["#e9b44c", "#1f9d8a", "#f4ecd8", "#e9a23b"],
            });
          }, 1300),
        );
      }
      if (mode === "daily") {
        timers.push(
          setTimeout(() => setShowStats(true), status === "won" ? 2600 : 1800),
        );
      }
    }
    prev.current = { mode, len: guesses.length };
    return () => timers.forEach(clearTimeout);
  }, [status, mode, guesses.length]);

  // Physical keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape") {
        setShowStats(false);
        closeHelp();
        return;
      }
      if (showStats || showHelp) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleEnter();
      } else if (e.key === "Backspace") removeLetter();
      else if (ALL_LETTERS.has(e.key)) addLetter(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addLetter, removeLetter, handleEnter, showStats, showHelp]);
  const tab = (active: boolean) =>
    `relative rounded-full px-4 py-0.5 leading-loose transition ${
      active
        ? "bg-gradient-to-b from-[#e8c777] to-[#a8792b] pl-7 text-[#24170b] shadow-[inset_0_1px_1px_#fff5c8,inset_0_-2px_3px_#6e4a16,0_1px_3px_#100903] after:absolute after:left-1.5 after:top-1/2 after:size-4 after:-translate-y-1/2 after:rounded-full after:border after:border-[#f5e2a7] after:bg-[radial-gradient(circle_at_35%_30%,#fff4bf,#b18438_62%,#684515)] after:shadow-[0_1px_2px_#251507]"
        : "text-[#f3e6cf] hover:text-white"
    }`;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center gap-2 px-3 py-4 sm:gap-3 sm:px-4 sm:py-6">
      <header className="relative w-full rounded-xl border-2 border-[#b58a42] bg-[linear-gradient(100deg,#6b4426,#55371f_38%,#4a2e1a_70%,#664123)] px-4 pb-2 text-center shadow-[inset_0_1px_2px_#d5ae66,inset_0_-5px_8px_#2a170b,0_5px_12px_#090503] plaque-studs before:absolute before:inset-[5px] before:rounded-[.6rem] before:border before:border-[#d7ad5a]/45 before:content-['']">
        <h1 className="title-glow relative z-10 font-urdu text-4xl leading-none sm:text-6xl sm:leading-[1.25]">لفظ</h1>
        <p className="font-urdu text-xs leading-tight text-[#f3e6cf] sm:text-sm">
          روزانہ اردو پہیلی
        </p>
      </header>

      <div className="flex items-center gap-2">
        <div className="font-urdu flex gap-1 rounded-full border border-[#9c7438] bg-[#24170d] p-1 text-sm shadow-[inset_0_2px_5px_#100903,0_2px_4px_#090503]">
          <button className={tab(mode === "daily")} onClick={goDaily}>
            روزانہ
          </button>
          <button className={tab(mode === "practice")} onClick={goPractice}>
            مشق
          </button>
        </div>
        <button
          onClick={() => setShowHelp(true)}
          aria-label="How to play"
          className="rounded-full border border-[#a9823d] bg-[#4a2e1a] px-3 py-1 text-lg font-bold text-[#f3e6cf] shadow-[inset_0_1px_2px_#c39b58,0_2px_4px_#090503] transition active:scale-95"
        >
          ?
        </button>
        <button
          onClick={() => setShowStats(true)}
          aria-label="Statistics"
          className="rounded-full border border-[#a9823d] bg-[#4a2e1a] px-3 py-1 text-lg text-[#f3e6cf] shadow-[inset_0_1px_2px_#c39b58,0_2px_4px_#090503] transition active:scale-95"
        >
          📊
        </button>
      </div>

      <Board
        guesses={guesses}
        current={current}
        answer={answer}
        shake={shake}
      />

      {mode === "practice" && (
        <button
          onClick={newPractice}
          className="font-urdu rounded-full border border-[#b58a42] bg-[#4a2e1a] px-5 py-0.5 text-sm leading-loose text-[#f3e6cf] shadow-[inset_0_1px_2px_#c39b58,0_2px_4px_#090503] transition active:scale-95"
        >
          ↻ نیا کھیل
        </button>
      )}

      {status !== "playing" && (
        <div
          className="font-urdu animate-rise rounded-2xl border border-[#b58a42] bg-[#3a2517] px-6 py-3 text-center text-xl leading-loose text-[#f3e6cf] shadow-[inset_0_2px_5px_#1a1009,0_5px_12px_#090503]"
          style={{ animationDelay: "1.2s" }}
        >
          {status === "won" ? "شاباش! 🎉" : `جواب: ${answer}`}
          {mode === "daily" && (
            <p className="text-sm text-[#f3e6cf]">کل نیا لفظ آئے گا۔</p>
          )}
          {canShare && (
            <button
              onClick={handleShare}
              className="font-urdu mt-2 rounded-full bg-gradient-to-b from-[#e8c777] to-[#8c6420] px-5 py-1 text-base leading-loose text-[#24170b] shadow-[inset_0_1px_1px_#fff5c8,0_2px_4px_#170d06] transition active:scale-95"
            >
              شیئر کریں
            </button>
          )}
        </div>
      )}

      <Keyboard
        letterStates={letterStates}
        onLetter={addLetter}
        onEnter={handleEnter}
        onBackspace={removeLetter}
      />

      {import.meta.env.DEV && mode === "daily" && (
        <button
          onClick={resetToday}
          className="text-xs text-[#c1a979] underline"
        >
          dev: reset today (also clears stats)
        </button>
      )}
      {showHelp && <HowToPlay onClose={closeHelp} />}
      {showStats && (
        <StatsModal
          stats={stats}
          streak={displayStreak(stats, getDayIndex())}
          onClose={() => setShowStats(false)}
          onShare={canShare ? handleShare : undefined}
        />
      )}

      {toast && (
        <div className="font-urdu fixed bottom-4 left-1/2 z-60 -translate-x-1/2 rounded-full border border-[#c39b58] bg-[#f3e6cf] px-5 py-2 text-sm leading-loose text-[#24170b] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
