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
    `rounded-full px-5 py-1 leading-loose transition ${
      active
        ? "bg-[#e9b44c] text-[#1a1200]"
        : "text-indigo-200/70 hover:text-white"
    }`;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center gap-4 px-3 py-6">
      <header className="text-center">
        <h1 className="title-glow font-urdu text-6xl leading-[2.2]">لفظ</h1>
        <p className="font-urdu text-sm text-indigo-200/60">
          روزانہ اردو پہیلی
        </p>
      </header>

      <div className="flex items-center gap-3">
        <div className="font-urdu flex gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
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
          className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-lg font-bold transition hover:bg-white/10 active:scale-95"
        >
          ?
        </button>
        <button
          onClick={() => setShowStats(true)}
          aria-label="Statistics"
          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-lg transition hover:bg-white/10 active:scale-95"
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
          className="font-urdu rounded-full border border-[#e9b44c]/50 px-5 py-1 text-sm leading-loose text-[#e9b44c] transition hover:bg-[#e9b44c]/10 active:scale-95"
        >
          ↻ نیا کھیل
        </button>
      )}

      {status !== "playing" && (
        <div
          className="font-urdu animate-rise rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-center text-xl leading-loose backdrop-blur"
          style={{ animationDelay: "1.2s" }}
        >
          {status === "won" ? "شاباش! 🎉" : `جواب: ${answer}`}
          {mode === "daily" && (
            <p className="text-sm text-indigo-200/60">کل نیا لفظ آئے گا۔</p>
          )}
          {canShare && (
            <button
              onClick={handleShare}
              className="font-urdu mt-2 rounded-full bg-[#1f9d8a] px-5 py-1 text-base leading-loose text-white transition active:scale-95"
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
          className="text-xs text-slate-500 underline"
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
        <div className="font-urdu fixed bottom-6 left-1/2 z-60 -translate-x-1/2 rounded-full bg-white px-5 py-2 text-sm leading-loose text-black shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
