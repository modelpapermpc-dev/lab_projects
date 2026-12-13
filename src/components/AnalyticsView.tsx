import React, { useMemo } from 'react';
import { getTodayIso } from '../data/seedData';
import type { EdunovaState } from '../types';
import { computeDashboardStats, countPracticedLabDomains, formatLocalDateIso } from '../utils/calculations';

interface AnalyticsViewProps {
  state: EdunovaState;
}

export function AnalyticsView({ state }: AnalyticsViewProps) {
  const todayIso = getTodayIso();
  const stats = useMemo(
    () => computeDashboardStats(state.subjects, state.tasks, state.quizHistory, state.activityLog, todayIso),
    [state.subjects, state.tasks, state.quizHistory, state.activityLog, todayIso]
  );

  const subjectProgress = useMemo(() => {
    return state.subjects.map((sub) => {
      const total = sub.chapters.reduce((acc, c) => acc + c.topics.length, 0);
      const completed = sub.chapters.reduce((acc, c) => acc + c.topics.filter((t) => t.completed).length, 0);
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { id: sub.id, name: sub.name, code: sub.code, total, completed, pct, accentHex: sub.accentHex };
    });
  }, [state.subjects]);

  const practicedLabDomains = useMemo(
    () => countPracticedLabDomains(state.labsCompletedIds),
    [state.labsCompletedIds]
  );

  const weeklyActivity = useMemo(() => {
    const byDate = new Map(state.activityLog.map((e) => [e.date, e]));
    const rows = [];
    for (let offset = -6; offset <= 0; offset += 1) {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const iso = formatLocalDateIso(d);
      const entry = byDate.get(iso);
      rows.push({
        date: iso,
        label: new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        minutes: entry?.minutesStudied ?? 0,
        lessons: entry?.lessonsCompleted ?? 0,
        labs: entry?.labsRun ?? 0,
        quizzes: entry?.quizzesTaken ?? 0,
      });
    }
    return rows;
  }, [state.activityLog]);

  const maxMinutes = Math.max(60, ...weeklyActivity.map((r) => r.minutes));
  const totalHours = (stats.totalStudyMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-slate-950">Progress &amp; Learning Analytics</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live metrics computed from your completed syllabus lessons, virtual labs, study planner, and quiz history.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Study Time</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-950 mt-2">{totalHours} hrs</p>
          <p className="text-xs text-slate-500 mt-1">{stats.totalStudyMinutes} minutes logged</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed Topics</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-emerald-700 mt-2">
            {stats.completedLessons}/{stats.totalLessons}
          </p>
          <p className="text-xs text-slate-500 mt-1">Across {stats.totalSubjects} subjects</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average Quiz Score</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-blue-700 mt-2">{stats.averageQuizScore}%</p>
          <p className="text-xs text-slate-500 mt-1">{state.quizHistory.length} quizzes taken</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Learning Streak</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-sky-700 mt-2">
            {stats.studyStreakDays} {stats.studyStreakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs text-slate-500 mt-1">{practicedLabDomains}/7 lab domains practiced</p>
        </div>
      </div>

      {/* Subject-wise Progress + Quiz Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-950">Subject-Wise Mastery</h2>
          <div className="space-y-4">
            {subjectProgress.map((sub) => (
              <div key={sub.id}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-semibold text-slate-950">{sub.name}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {sub.completed}/{sub.total} ({sub.pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${sub.pct}%`, backgroundColor: sub.accentHex }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-950">Quiz Score Progression</h2>
          {state.quizHistory.length === 0 ? (
            <p className="text-sm text-slate-500">Take a quiz to chart your score progression.</p>
          ) : (
            <div className="space-y-3">
              {state.quizHistory.slice(0, 6).map((q) => (
                <div key={q.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-950">
                      {q.subject} ({q.difficulty})
                    </span>
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      {q.percentage}% ({q.score}/{q.total})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500"
                      style={{ width: `${q.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 7-Day Activity Breakdown */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-950 mb-4">Weekly Activity Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Date</th>
                <th className="py-2.5 pr-4 font-semibold">Study Minutes</th>
                <th className="py-2.5 pr-4 font-semibold">Lessons</th>
                <th className="py-2.5 pr-4 font-semibold">Labs</th>
                <th className="py-2.5 font-semibold">Quizzes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {weeklyActivity.map((row) => (
                <tr key={row.date}>
                  <td className="py-3 pr-4 font-medium text-slate-950">{row.label}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-28 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${Math.round((row.minutes / maxMinutes) * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs tabular-nums">{row.minutes}m</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums">{row.lessons}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums">{row.labs}</td>
                  <td className="py-3 font-mono tabular-nums">{row.quizzes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
