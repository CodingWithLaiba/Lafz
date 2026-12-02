import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import Board from "./components/Board";
import Keyboard from "./components/keyboard";
import { ALL_LETTERS } from "./data/keys";
import { useGame, WORD_LENGTH } from "./hooks/useGames";
import { evaluateGuess } from "./utils/evaluateGuess";
import type { TileState } from "./utils/evaluateGuess";

const RANK: Record<TileState, number> = { absent: 1, present: 2, correct: 3 };

export default function App() {
  const {
    mode,
    answer,
    guesses,
    current,
    status,
    addLetter,
    removeLetter,
    submit,
    newPractice,
    goPractice,
    goDaily,
    resetToday,
  } = useGame();
  const [shake, setShake] = useState(false);
  const prev = useRef({ mode, len: guesses.length });

  const handleEnter = () => {
    if (status === "playing" && Array.from(current).length < WORD_LENGTH) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    submit();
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

  // Confetti only when a guess in the current mode wins the game
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (
      status === "won" &&
      prev.current.mode === mode &&
      guesses.length === prev.current.len + 1
    ) {
      timer = setTimeout(() => {
        confetti({
          particleCount: 140,
          spread: 85,
          origin: { y: 0.6 },
          colors: ["#e9b44c", "#1f9d8a", "#f4ecd8", "#e9a23b"],
        });
      }, 1300);
    }
    prev.current = { mode, len: guesses.length };
    return () => clearTimeout(timer);
  }, [status, mode, guesses.length]);

  // Physical keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleEnter();
      } else if (e.key === "Backspace") removeLetter();
      else if (ALL_LETTERS.has(e.key)) addLetter(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [addLetter, removeLetter, handleEnter]);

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

      <div className="font-urdu flex gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
        <button className={tab(mode === "daily")} onClick={goDaily}>
          روزانہ
        </button>
        <button className={tab(mode === "practice")} onClick={goPractice}>
          مشق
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
          dev: reset today
        </button>
      )}
    </div>
  );
}
