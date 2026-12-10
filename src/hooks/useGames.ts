import { useEffect, useState } from "react";
import { WORDS } from "../data/words";
import { getDailyWord, getDayIndex } from "../utils/dailyWord";
import { EMPTY_STATS, loadStats, recordGame, saveStats } from '../utils/stats'
import type { Stats } from '../utils/stats'
export const WORD_LENGTH = 4;
export const MAX_TRIES = 6;

export type Status = "playing" | "won" | "lost";
export type Mode = "daily" | "practice";

const KEY = "lafz-game";

function load(day: number): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const saved = JSON.parse(raw) as { day: number; guesses: string[] };
    return saved.day === day ? saved.guesses : [];
  } catch {
    return [];
  }
}

export function useGame() {
  const day = getDayIndex();
  const dailyAnswer = getDailyWord();
  const [stats, setStats] = useState<Stats>(loadStats);

  const [mode, setMode] = useState<Mode>("daily");
  const [dailyGuesses, setDailyGuesses] = useState<string[]>(() => load(day));
  const [practiceWord, setPracticeWord] = useState("");
  const [practiceGuesses, setPracticeGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");

  const answer = mode === "daily" ? dailyAnswer : practiceWord;
  const guesses = mode === "daily" ? dailyGuesses : practiceGuesses;
  const setGuesses = mode === "daily" ? setDailyGuesses : setPracticeGuesses;

  const status: Status = guesses.includes(answer)
    ? "won"
    : guesses.length >= MAX_TRIES
      ? "lost"
      : "playing";

  // Only the daily game is saved
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ day, guesses: dailyGuesses }));
    } catch {
      /* storage unavailable, ignore */
    }
  }, [day, dailyGuesses]);
  useEffect(() => {
    saveStats(stats);
  }, [stats]);
  const addLetter = (ch: string) => {
    if (status !== "playing") return;
    setCurrent((c) => (Array.from(c).length < WORD_LENGTH ? c + ch : c));
  };

  const removeLetter = () => {
    if (status !== "playing") return;
    setCurrent((c) => Array.from(c).slice(0, -1).join(""));
  };

  const submit = () => {
    if (status !== "playing" || Array.from(current).length !== WORD_LENGTH)
      return;
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent("");
    if (mode === "daily") {
      const won = current === answer;
      if (won || next.length >= MAX_TRIES) {
        setStats((s) => recordGame(s, day, won, next.length));
      }
    }
  };

  const newPractice = () => {
    const pool = WORDS.filter((w) => w !== practiceWord);
    setPracticeWord(pool[Math.floor(Math.random() * pool.length)]);
    setPracticeGuesses([]);
    setCurrent("");
    setMode("practice");
  };

  const goPractice = () => {
    if (!practiceWord) {
      newPractice();
      return;
    }
    setCurrent("");
    setMode("practice");
  };

  const goDaily = () => {
    setCurrent("");
    setMode("daily");
  };

  // Development helper only, never shown in the live app
  const resetToday = () => {
    setDailyGuesses([]);
    setStats(EMPTY_STATS);
    setCurrent('');
  };

  return {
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
  };
}
