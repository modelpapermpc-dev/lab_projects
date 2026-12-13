import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_BANK } from '../data/seedData';
import type { DifficultyLevel, QuizAttempt, QuizQuestion } from '../types';
import { scoreQuizAnswers } from '../utils/calculations';

interface QuizViewProps {
  subjects: string[];
  quizHistory: QuizAttempt[];
  onRecordQuizAttempt: (attempt: QuizAttempt) => void;
}

export function QuizView({ subjects, quizHistory, onRecordQuizAttempt }: QuizViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | DifficultyLevel>('all');

  const [phase, setPhase] = useState<'setup' | 'active' | 'results'>('setup');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [startTimeMs, setStartTimeMs] = useState(0);
  const [lastScore, setLastScore] = useState<ReturnType<typeof scoreQuizAnswers> | null>(null);

  const matchingPool = useMemo(() => {
    return QUIZ_BANK.filter((q) => {
      if (selectedSubject !== 'All' && q.subject !== selectedSubject) return false;
      if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) return false;
      return true;
    });
  }, [selectedSubject, selectedDifficulty]);

  const startQuiz = () => {
    if (matchingPool.length === 0) return;
    const chosen = matchingPool.slice(0, 6);
    setActiveQuestions(chosen);
    setAnswers({});
    setSecondsLeft(chosen.length * 45);
    setStartTimeMs(Date.now());
    setLastScore(null);
    setPhase('active');
  };

  const submitQuiz = () => {
    const result = scoreQuizAnswers(activeQuestions, answers);
    const durationSeconds = Math.max(5, Math.round((Date.now() - startTimeMs) / 1000));
    setLastScore(result);
    setPhase('results');
    onRecordQuizAttempt({
      id: `quiz-${Date.now()}`,
      subject: selectedSubject,
      difficulty: selectedDifficulty === 'all' ? 'intermediate' : selectedDifficulty,
      score: result.score,
      total: result.total,
      percentage: result.percentage,
      durationSeconds,
      completedAt: new Date().toISOString(),
    });
  };

  const submitRef = useRef(submitQuiz);
  submitRef.current = submitQuiz;

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'active' && secondsLeft <= 0) {
      submitRef.current();
    }
  }, [phase, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-slate-950">Quiz &amp; Exam Preparation</h1>
        <p className="text-sm text-slate-600 mt-1">
          Practice timed multiple-choice tests from the local question bank with instant grading and answer explanations.
        </p>
      </div>

      {phase === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-950">Configure Practice Quiz</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quiz-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject
                </label>
                <select
                  id="quiz-subject"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option value="All">All Subjects (Mixed Inter Prep)</option>
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quiz-difficulty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Difficulty Level
                </label>
                <select
                  id="quiz-difficulty"
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value as 'all' | DifficultyLevel)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option value="all">Mixed Difficulty</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-4 text-sm text-slate-700 flex items-center justify-between">
              <span>
                Questions ready: <strong className="font-mono text-slate-950">{Math.min(6, matchingPool.length)}</strong>
              </span>
              <span className="text-xs text-slate-500">45 seconds per question</span>
            </div>

            {matchingPool.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-amber-950">
                  No questions match <strong>{selectedSubject}</strong> ({selectedDifficulty}) in the question bank yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('All');
                    setSelectedDifficulty('all');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded-lg hover:bg-amber-100 shrink-0 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={startQuiz}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Start Timed Quiz</span>
            </button>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-950 mb-4">Recent Quiz History</h2>
            {quizHistory.length === 0 ? (
              <p className="text-sm text-slate-500">No quizzes attempted yet. Start your first test to track scores!</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {quizHistory.slice(0, 6).map((attempt) => (
                  <li key={attempt.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{attempt.subject}</p>
                      <p className="text-xs text-slate-500 capitalize">
                        {attempt.difficulty} · {new Date(attempt.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold font-mono tabular-nums text-blue-700">
                        {attempt.percentage}%
                      </p>
                      <p className="text-xs font-mono text-slate-500">
                        {attempt.score}/{attempt.total}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {phase === 'active' && (
        <div className="space-y-5">
          <div className="bg-[#070d1f] text-white rounded-2xl p-4 px-6 flex items-center justify-between">
            <p className="text-sm font-semibold">
              {selectedSubject} · Answered {Object.keys(answers).length}/{activeQuestions.length}
            </p>
            <div className="inline-flex items-center gap-2 font-mono text-sm font-bold text-amber-300">
              <Clock className="w-4 h-4" />
              <span>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {activeQuestions.map((q, idx) => (
              <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <p className="text-xs text-slate-500">
                  Question {idx + 1} · {q.subject} · {q.yearLevel || q.difficulty}
                </p>
                <h3 className="text-base font-semibold text-slate-950">{q.question}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'border-blue-600 bg-blue-50 text-blue-950 font-semibold'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitQuiz}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl cursor-pointer"
            >
              Submit Answers
            </button>
          </div>
        </div>
      )}

      {phase === 'results' && lastScore && (
        <div className="space-y-5">
          <div className="bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-sky-300 font-medium">Quiz Completed</p>
              <h2 className="text-3xl font-bold font-mono tabular-nums mt-1" data-testid="quiz-result-score">
                {lastScore.score} / {lastScore.total} ({lastScore.percentage}%)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-white hover:bg-sky-50 rounded-xl cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Take Another Quiz</span>
            </button>
          </div>

          <div className="space-y-4">
            {activeQuestions.map((q, idx) => {
              const chosen = answers[q.id];
              const correct = chosen === q.correctIndex;
              return (
                <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-950">
                      {idx + 1}. {q.question}
                    </h3>
                    {correct ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                        <XCircle className="w-4 h-4" /> Incorrect
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    Your answer: <strong>{chosen !== undefined ? q.options[chosen] : 'Not answered'}</strong> · Correct
                    answer: <strong className="text-emerald-700">{q.options[q.correctIndex]}</strong>
                  </p>
                  <p className="text-xs text-slate-700 bg-[#f8fafc] border border-slate-200 rounded-lg p-3">
                    Explanation: {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
