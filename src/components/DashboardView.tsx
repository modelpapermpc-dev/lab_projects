import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Circle,
  Cpu,
  FileText,
  Flame,
  FlaskConical,
  Microscope,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getTodayIso, MOTIVATIONAL_QUOTES } from '../data/seedData';
import type { ActivityLogEntry, AppSection, EdunovaState } from '../types';
import {
  computeDashboardStats,
  countPracticedLabDomains,
  formatLocalDateIso,
  getInitials,
} from '../utils/calculations';
import type { LabDomain } from './VirtualLabsView';

interface DashboardViewProps {
  state: EdunovaState;
  onNavigate: (section: AppSection, labTab?: LabDomain) => void;
  onOpenNote: (noteId: string) => void;
  onToggleTask: (taskId: string) => void;
  onOpenSubjectTopic: (subjectId: string) => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardView({
  state,
  onNavigate,
  onOpenNote,
  onToggleTask,
  onOpenSubjectTopic,
}: DashboardViewProps) {
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % MOTIVATIONAL_QUOTES.length);

  const todayIso = getTodayIso();
  const stats = useMemo(
    () => computeDashboardStats(state.subjects, state.tasks, state.quizHistory, state.activityLog, todayIso),
    [state.subjects, state.tasks, state.quizHistory, state.activityLog, todayIso]
  );
  const practicedLabsCount = useMemo(
    () => countPracticedLabDomains(state.labsCompletedIds),
    [state.labsCompletedIds]
  );

  // Find next pending topic for Continue Learning card
  const nextPendingTopic = useMemo(() => {
    for (const subject of state.subjects) {
      for (const chapter of subject.chapters) {
        const pending = chapter.topics.find((t) => !t.completed);
        if (pending) {
          return { subject, chapter, topic: pending };
        }
      }
    }
    const firstSub = state.subjects[0];
    const firstChap = firstSub?.chapters[0];
    const firstTopic = firstChap?.topics[0];
    return firstSub && firstChap && firstTopic ? { subject: firstSub, chapter: firstChap, topic: firstTopic } : null;
  }, [state.subjects]);

  const recentNotes = useMemo(
    () =>
      [...state.notes]
        .sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))
        .slice(0, 4),
    [state.notes]
  );

  const upcomingTasks = useMemo(
    () =>
      [...state.tasks]
        .filter((t) => !t.completed)
        .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`))
        .slice(0, 4),
    [state.tasks]
  );

  const last7Days: ActivityLogEntry[] = useMemo(() => {
    const byDate = new Map(state.activityLog.map((e) => [e.date, e]));
    const days: ActivityLogEntry[] = [];
    for (let offset = -6; offset <= 0; offset += 1) {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const iso = formatLocalDateIso(d);
      days.push(
        byDate.get(iso) ?? {
          date: iso,
          minutesStudied: 0,
          lessonsCompleted: 0,
          labsRun: 0,
          quizzesTaken: 0,
        }
      );
    }
    return days;
  }, [state.activityLog]);

  const maxMinutes = Math.max(60, ...last7Days.map((d) => d.minutesStudied));
  const todayMinutes = last7Days[last7Days.length - 1]?.minutesStudied ?? 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(15, state.profile.dailyStudyTargetMinutes)) * 100));
  const lessonPct = stats.totalLessons > 0 ? Math.round((stats.completedLessons / stats.totalLessons) * 100) : 0;
  const activeWeekDays = last7Days.filter((day) => day.minutesStudied > 0).length;
  const quote = MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  return (
    <div className="space-y-8">
      {/* Personalized Greeting Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#070d1f] via-[#0f172a] to-[#1e3a8a] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start sm:items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold text-white shrink-0 shadow-md border border-white/15"
            style={{ backgroundColor: state.profile.avatarColor || '#2563eb' }}
          >
            {getInitials(state.profile.name)}
          </div>
          <div>
            <p className="text-xs font-medium text-sky-300 mb-1">
              {state.profile.educationLevel} · {state.profile.stream}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white headline-balance">
              {getTimeGreeting()}, {state.profile.name} 👋
            </h1>
            <p className="text-sm sm:text-base text-sky-100/85 mt-1">
              Ready to learn something new today?
            </p>
          </div>
        </div>

        {/* Today's Study Goal Card */}
        <div className="lg:w-80 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 shrink-0">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-sky-200">Today’s Study Goal</span>
            <span className="font-mono tabular-nums font-semibold text-white">
              {todayMinutes} / {state.profile.dailyStudyTargetMinutes} min
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-black/40 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-300 transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-sky-100/85">
              {goalPct >= 100 ? 'Daily target reached!' : `${goalPct}% completed`}
            </p>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Flame className="w-4 h-4" />
              <span className="font-mono tabular-nums">{stats.studyStreakDays} day streak</span>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Action Cards: Continue Learning · Ask AI Tutor · Explore Virtual Labs */}
      <section aria-label="Primary study actions" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-400 hover:-translate-y-0.5 transition-all">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-blue-700">Continue Learning</span>
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            {nextPendingTopic ? (
              <>
                <h2 className="text-lg font-bold text-slate-950 leading-snug">
                  {nextPendingTopic.topic.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {nextPendingTopic.subject.name} · {nextPendingTopic.topic.yearLevel || 'Core'} ·{' '}
                  {nextPendingTopic.topic.durationMinutes} min
                </p>
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Syllabus progress</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-950">{lessonPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${lessonPct}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">All syllabus lessons completed.</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => nextPendingTopic && onOpenSubjectTopic(nextPendingTopic.subject.id)}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            <span>Continue Lesson</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-sky-400 hover:-translate-y-0.5 transition-all">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-sky-700">Ask AI Tutor</span>
              <Sparkles className="w-4 h-4 text-sky-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-950 leading-snug">
              Stuck on a formula or concept?
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Get step-by-step Inter 1st &amp; 2nd Year explanations, worked examples, and revision questions with Nova.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tutor')}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0b1426] hover:bg-[#13203b] rounded-xl transition-colors cursor-pointer"
          >
            <span>Open AI Tutor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-400 hover:-translate-y-0.5 transition-all">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-blue-700">Explore Virtual Labs</span>
              <FlaskConical className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-950 leading-snug">
              Run interactive subject practicals
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Experiment with Maths plotters, Ohm’s Law, Titration curves, Microscopy, Binary Search &amp; English Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('labs', 'math')}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl transition-colors cursor-pointer"
          >
            <span>Enter Virtual Lab</span>
            <ArrowRight className="w-4 h-4 text-blue-700" />
          </button>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section aria-label="Study metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Subjects</p>
          <p className="text-3xl font-bold text-slate-950 font-mono tabular-nums mt-2" data-testid="stat-total-subjects">
            {stats.totalSubjects}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">Active Inter tracks</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed Lessons</p>
          <p className="text-3xl font-bold text-emerald-700 font-mono tabular-nums mt-2" data-testid="stat-completed-lessons">
            {stats.completedLessons}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">Of {stats.totalLessons} total topics</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Pending Lessons</p>
          <p className="text-3xl font-bold text-sky-700 font-mono tabular-nums mt-2" data-testid="stat-pending-lessons">
            {stats.pendingLessons}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">{stats.pendingTasksCount} planner tasks open</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Study Streak</p>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-blue-700 font-mono tabular-nums mt-2" data-testid="stat-study-streak">
            {stats.studyStreakDays} {stats.studyStreakDays === 1 ? 'day' : 'days'}
          </p>
          <div className="flex gap-1 mt-2" aria-label={`${activeWeekDays} active study days in the last 7 days`}>
            {last7Days.map((day) => (
              <span
                key={day.date}
                title={`${day.date}: ${day.minutesStudied} minutes`}
                className={`h-2 flex-1 rounded-full ${
                  day.minutesStudied > 0 ? 'bg-amber-400' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Learning Progress Chart + Daily Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Learning Progress</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily study minutes logged across lessons, labs, and quizzes
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
            >
              View Progress →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {last7Days.map((day) => {
              const heightPct = Math.max(8, Math.round((day.minutesStudied / maxMinutes) * 100));
              const weekdayLabel = new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
                weekday: 'short',
              });
              const isToday = day.date === todayIso;
              return (
                <div key={day.date} className="flex flex-col items-center h-full justify-end gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {day.minutesStudied}m
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 rounded-lg overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        isToday ? 'bg-blue-600' : 'bg-sky-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${day.minutesStudied} minutes`}
                    />
                  </div>
                  <span className={`text-xs ${isToday ? 'font-semibold text-slate-950' : 'text-slate-500'}`}>
                    {weekdayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="text-xs font-semibold text-blue-700">Daily Motivational Quote</p>
              <button
                type="button"
                onClick={() => setQuoteIdx((prev) => prev + 1)}
                aria-label="Next motivational quote"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-950 hover:bg-slate-100 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <blockquote className="text-base font-medium text-slate-950 leading-relaxed">
              “{quote.quote}”
            </blockquote>
            <p className="text-xs text-slate-500 mt-3">— {quote.author}</p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Labs practiced: <strong className="text-slate-950 font-mono">{practicedLabsCount}/7</strong></span>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              Student Profile →
            </button>
          </div>
        </section>
      </div>

      {/* Quick Access to All 7 Virtual Labs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Virtual Laboratory Benches (7 Subjects)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tap any subject lab to launch interactive simulations immediately
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('labs')}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
          >
            All Labs →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'math' as const, label: 'Mathematics Lab', desc: 'Quadratics & 2×2 Matrices', icon: Calculator },
            { id: 'physics' as const, label: 'Physics Lab', desc: "Ohm's I–V Curve & Pendulum", icon: Zap },
            { id: 'chemistry' as const, label: 'Chemistry Lab', desc: 'Titration Curve & pH Scale', icon: FlaskConical },
            { id: 'biology' as const, label: 'Biology Lab', desc: 'Microscope & Anatomy', icon: Microscope },
            { id: 'cs' as const, label: 'Computer Science', desc: 'HTML, Python & Binary Search', icon: Cpu },
            { id: 'electronics' as const, label: 'Electronics Lab', desc: 'LED & Resistor Network', icon: Zap },
            { id: 'english' as const, label: 'English Studio', desc: 'Active Voice & Précis Lab', icon: BookText },
          ].map((lab) => {
            const Icon = lab.icon;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => onNavigate('labs', lab.id)}
                className="text-left p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 transition-all hover:-translate-y-0.5 cursor-pointer group"
              >
                <Icon className="w-5 h-5 text-blue-700 mb-2.5 group-hover:text-sky-600" />
                <p className="text-sm font-semibold text-slate-950">{lab.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{lab.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Notes & Upcoming Study Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold text-slate-950">Recent Notes</h2>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              My Notes →
            </button>
          </div>

          {recentNotes.length === 0 ? (
            <div className="py-8 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-600">No study notes created yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Create First Note
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentNotes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => onOpenNote(note.id)}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-blue-50/40 rounded-lg px-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-950 truncate">{note.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {note.subject} · Updated {new Date(note.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold text-slate-950">Upcoming Study Tasks</h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              Study Planner →
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-600">All scheduled study tasks are complete.</p>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Schedule New Task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => (
                <li key={task.id} className="py-3 flex items-start justify-between gap-3 px-1">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={`Mark "${task.title}" complete`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 cursor-pointer shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-950 truncate">{task.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {task.subject} · Due {task.dueDate} at {task.dueTime} · {task.estimatedMinutes} min
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
