'use client';

import { useState, useEffect, useCallback } from 'react';
import type { AptitudeTest } from '@/lib/tests';

// ── LocalStorage helpers ─────────────────────────────────────────────────────

interface SavedResult {
  score: number;
  total: number;
  date: string;
}

function storageKey(testId: string): string {
  return `apt_score_${testId}`;
}

function loadResult(testId: string): SavedResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey(testId));
    return raw ? (JSON.parse(raw) as SavedResult) : null;
  } catch {
    return null;
  }
}

function saveResult(testId: string, score: number, total: number): void {
  try {
    const result: SavedResult = {
      score,
      total,
      date: new Date().toLocaleDateString('en-IN', {
        year: 'numeric', month: 'short', day: 'numeric',
      }),
    };
    window.localStorage.setItem(storageKey(testId), JSON.stringify(result));
  } catch {
    // Silently ignore — localStorage may be unavailable in private mode
  }
}

// ── Sub-components ───────────────────────────────────────────────────────────

interface ResultBannerProps {
  score: number;
  total: number;
  onRetake: () => void;
}

function ResultBanner({ score, total, onRetake }: ResultBannerProps) {
  const pct = Math.round((score / total) * 100);
  const grade =
    pct >= 80 ? { label: 'Excellent 🏆', color: 'text-green-700', bg: 'bg-green-50 border-green-300' }
    : pct >= 60 ? { label: 'Good 👍', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-300' }
    : pct >= 40 ? { label: 'Fair 📚', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-300' }
    : { label: 'Needs Practice 💪', color: 'text-red-700', bg: 'bg-red-50 border-red-300' };

  return (
    <div className={`rounded-2xl border-2 p-8 text-center ${grade.bg}`}>
      <p className={`text-5xl font-extrabold mb-2 ${grade.color}`}>{pct}%</p>
      <p className={`text-xl font-bold mb-1 ${grade.color}`}>{grade.label}</p>
      <p className="text-gray-600 mt-1">
        You scored <strong>{score}</strong> out of <strong>{total}</strong>
      </p>
      <p className="text-xs text-gray-400 mt-1">Score saved to your browser</p>
      <button
        onClick={onRetake}
        className="mt-6 inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition"
      >
        Retake Test
      </button>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────

interface Props {
  test: AptitudeTest;
}

export default function AptitudeQuiz({ test }: Props) {
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'done'>('intro');
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [prevResult, setPrevResult] = useState<SavedResult | null>(null);

  // Load any previously saved score on mount
  useEffect(() => {
    setPrevResult(loadResult(test.id));
  }, [test.id]);

  const question = test.questions[current];
  const totalQ = test.questions.length;

  const handleSelect = (idx: number) => {
    if (revealed) return;
    setSelected(idx);
  };

  const handleConfirm = useCallback(() => {
    if (selected === null || revealed) return;
    setRevealed(true);
    if (selected === question.answer) {
      setScore((s) => s + 1);
    }
  }, [selected, revealed, question.answer]);

  const handleNext = useCallback(() => {
    const nextIdx = current + 1;
    if (nextIdx >= totalQ) {
      // Quiz finished — save result
      const finalScore = score + (selected === question.answer ? 1 : 0);
      saveResult(test.id, finalScore, totalQ);
      setScore(finalScore);
      setPhase('done');
    } else {
      setCurrent(nextIdx);
      setSelected(null);
      setRevealed(false);
    }
  }, [current, totalQ, score, selected, question.answer, test.id]);

  const handleRetake = () => {
    setCurrent(0);
    setSelected(null);
    setRevealed(false);
    setScore(0);
    setPhase('quiz');
  };

  const progress = ((current + (revealed ? 1 : 0)) / totalQ) * 100;

  // ── Intro screen ────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="text-6xl mb-4">{test.emoji}</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">{test.title}</h1>
        <p className="text-gray-500 mb-6">{test.desc}</p>
        <div className="inline-flex gap-6 text-sm text-gray-600 bg-gray-50 rounded-xl px-6 py-3 mb-8 border">
          <span>📝 {totalQ} questions</span>
          <span>⏱ {test.minutes} min suggested</span>
          <span>🆓 Guest mode</span>
        </div>

        {prevResult && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-sm text-indigo-700">
            Previous score: <strong>{prevResult.score}/{prevResult.total}</strong> ({Math.round((prevResult.score / prevResult.total) * 100)}%) — {prevResult.date}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setPhase('quiz')}
            className="bg-indigo-600 text-white px-10 py-4 rounded-lg font-bold hover:bg-indigo-700 transition text-lg"
          >
            {prevResult ? 'Retake Test' : 'Start Test'} →
          </button>
          <a
            href="/"
            className="bg-white border border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition text-lg"
          >
            ← All Tests
          </a>
        </div>
      </div>
    );
  }

  // ── Results screen ──────────────────────────────────────────────────────────
  if (phase === 'done') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Test Complete!</h2>
        <ResultBanner score={score} total={totalQ} onRetake={handleRetake} />
        <div className="mt-8 text-center">
          <a href="/" className="text-indigo-600 hover:underline font-medium text-sm">
            ← Back to All Tests
          </a>
        </div>
      </div>
    );
  }

  // ── Quiz screen ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-1">
          <span>Question {current + 1} of {totalQ}</span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-2 bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <p className="text-lg font-semibold text-gray-900 leading-snug">{question.q}</p>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {question.options.map((opt, idx) => {
          const isCorrect = idx === question.answer;
          const isSelected = idx === selected;
          let cls =
            'w-full text-left px-5 py-4 rounded-xl border-2 font-medium transition-all duration-150 ';

          if (!revealed) {
            cls += isSelected
              ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
              : 'border-gray-200 bg-white text-gray-800 hover:border-indigo-300 hover:bg-indigo-50';
          } else {
            if (isCorrect) {
              cls += 'border-green-500 bg-green-50 text-green-900';
            } else if (isSelected && !isCorrect) {
              cls += 'border-red-400 bg-red-50 text-red-800';
            } else {
              cls += 'border-gray-200 bg-white text-gray-400';
            }
          }

          return (
            <button key={idx} onClick={() => handleSelect(idx)} className={cls} disabled={revealed}>
              <span className="mr-3 font-bold text-gray-400">
                {['A', 'B', 'C', 'D'][idx]}.
              </span>
              {opt}
              {revealed && isCorrect && <span className="ml-2 text-green-600">✓</span>}
              {revealed && isSelected && !isCorrect && <span className="ml-2 text-red-500">✗</span>}
            </button>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {!revealed ? (
          <button
            onClick={handleConfirm}
            disabled={selected === null}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Confirm Answer
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition"
          >
            {current + 1 < totalQ ? 'Next Question →' : 'See Results →'}
          </button>
        )}
      </div>
    </div>
  );
}
