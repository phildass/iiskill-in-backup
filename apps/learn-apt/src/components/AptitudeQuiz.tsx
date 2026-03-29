'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import type { AptitudeTest } from '@/lib/tests';
import { loadGuestResult, saveGuestResult } from '@/lib/guest';
import { getAIAnalysis } from '@/lib/analysis';

// ── AI Career Report Modal ────────────────────────────────────────────────────

interface ModalProps {
  score: number;
  total: number;
  testTitle: string;
  analysis: string;
  onRetake: () => void;
}

function AIReportModal({ score, total, testTitle, analysis, onRetake }: ModalProps) {
  const pct = Math.round((score / total) * 100);
  const grade =
    pct >= 70
      ? { label: 'High Performer 🏆', color: 'text-green-700', ring: 'ring-green-400' }
      : pct >= 40
      ? { label: 'Developing 📈', color: 'text-blue-700', ring: 'ring-blue-400' }
      : { label: 'Needs Practice 💪', color: 'text-orange-600', ring: 'ring-orange-400' };

  return (
    /* Backdrop */
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl px-6 py-5">
          <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">
            🤖 AI Career Analysis
          </p>
          <h2 className="text-xl font-bold">{testTitle}</h2>
        </div>

        <div className="px-6 py-5">
          {/* Score ring */}
          <div className="flex items-center gap-5 mb-5">
            <div
              className={`w-20 h-20 rounded-full ring-4 ${grade.ring} flex items-center justify-center flex-shrink-0`}
            >
              <span className={`text-2xl font-extrabold ${grade.color}`}>{pct}%</span>
            </div>
            <div>
              <p className={`font-bold text-lg ${grade.color}`}>{grade.label}</p>
              <p className="text-gray-500 text-sm">
                {score} / {total} correct · Score saved to your browser
              </p>
            </div>
          </div>

          {/* Analysis */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-5">
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-2">
              Career Insight
            </p>
            <p className="text-gray-800 text-sm leading-relaxed">{analysis}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onRetake}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition text-sm"
            >
              Retake to Improve Score
            </button>
            <Link
              href="/"
              className="flex-1 text-center bg-white border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition text-sm"
            >
              ← All Tests
            </Link>
          </div>
        </div>
      </div>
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
  const [finalScore, setFinalScore] = useState(0);
  const [analysis, setAnalysis] = useState('');
  const [prevResult, setPrevResult] = useState<ReturnType<typeof loadGuestResult>>(null);

  // Load any previously saved score on mount
  useEffect(() => {
    setPrevResult(loadGuestResult(test.id));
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
      const fs = score + (selected === question.answer ? 1 : 0);
      const insight = getAIAnalysis(fs, totalQ, test.id);
      saveGuestResult(test.id, fs, totalQ, insight);
      setFinalScore(fs);
      setAnalysis(insight);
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
    setFinalScore(0);
    setAnalysis('');
    setPhase('quiz');
  };

  const progress = ((current + (revealed ? 1 : 0)) / totalQ) * 100;

  // ── Intro screen ────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="text-6xl mb-4">{test.emoji}</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{test.title}</h1>
        <p className="text-sm font-semibold text-indigo-600 mb-4">{test.careerTag}</p>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">{test.desc}</p>
        <div className="inline-flex gap-6 text-sm text-gray-600 bg-gray-50 rounded-xl px-6 py-3 mb-8 border">
          <span>📝 {totalQ} questions</span>
          <span>⏱ {test.minutes} min suggested</span>
          <span>🆓 Guest mode</span>
        </div>

        {prevResult && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4 text-left max-w-md mx-auto">
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1">
              Your Best Score
            </p>
            <p className="text-indigo-800 font-semibold text-sm">
              {prevResult.score}/{prevResult.total} ({Math.round((prevResult.score / prevResult.total) * 100)}%)
              — {prevResult.date}
            </p>
            {prevResult.analysis && (
              <p className="text-gray-500 text-xs mt-2 line-clamp-2">{prevResult.analysis}</p>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setPhase('quiz')}
            className="bg-indigo-600 text-white px-10 py-4 rounded-lg font-bold hover:bg-indigo-700 transition text-lg"
          >
            {prevResult ? 'Retake Test' : 'Start Test'} →
          </button>
          <Link
            href="/"
            className="bg-white border border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition text-lg"
          >
            ← All Tests
          </Link>
        </div>
      </div>
    );
  }

  // ── Quiz screen ─────────────────────────────────────────────────────────────
  return (
    <>
      {/* AI Report modal — shown immediately when done */}
      {phase === 'done' && (
        <AIReportModal
          score={finalScore}
          total={totalQ}
          testTitle={test.title}
          analysis={analysis}
          onRetake={handleRetake}
        />
      )}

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
              {current + 1 < totalQ ? 'Next Question →' : 'Get Career Insights →'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
