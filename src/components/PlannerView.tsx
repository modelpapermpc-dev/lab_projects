import React, { useMemo, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { getTodayIso } from '../data/seedData';
import type { StudyTask } from '../types';

interface PlannerViewProps {
  tasks: StudyTask[];
  subjects: string[];
  onAddTask: (task: StudyTask) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function PlannerView({ tasks, subjects, onAddTask, onToggleTask, onDeleteTask }: PlannerViewProps) {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('weekly');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0] || 'Physics');
  const [dueDate, setDueDate] = useState(getTodayIso());
  const [dueTime, setDueTime] = useState('18:00');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [error, setError] = useState('');

  const todayIso = getTodayIso();

  const dueReminders = useMemo(
    () => tasks.filter((t) => !t.completed && t.reminderEnabled && t.dueDate <= todayIso),
    [tasks, todayIso]
  );

  const visibleTasks = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`));
    if (viewMode === 'daily') {
      return sorted.filter((t) => t.dueDate === todayIso);
    }
    return sorted;
  }, [tasks, viewMode, todayIso]);

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a study task title.');
      return;
    }
    if (!dueDate) {
      setError('Please select a deadline date.');
      return;
    }
    const safeMinutes = Number.isFinite(estimatedMinutes)
      ? Math.max(5, Math.min(240, Math.round(estimatedMinutes)))
      : 30;
    onAddTask({
      id: `task-${Date.now()}`,
      title: title.trim(),
      subject,
      dueDate,
      dueTime,
      estimatedMinutes: safeMinutes,
      priority: 'normal',
      completed: false,
      reminderEnabled,
    });
    setTitle('');
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Personal Study Planner</h1>
          <p className="text-sm text-slate-600 mt-1">
            Schedule Inter 1st &amp; 2nd Year revision tasks, set deadlines, and manage in-app reminders.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('daily')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              viewMode === 'daily' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            Today View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('weekly')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              viewMode === 'weekly' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            Weekly / All
          </button>
        </div>
      </div>

      {/* In-App Study Reminders */}
      {dueReminders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <Bell className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950">
            <p className="font-semibold">Study Reminder: {dueReminders.length} task(s) scheduled for today</p>
            <p className="text-xs text-amber-800 mt-0.5">
              Next up: {dueReminders[0].title} ({dueReminders[0].subject} at {dueReminders[0].dueTime})
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Add Task Form */}
        <form onSubmit={handleCreate} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-slate-950">Add Study Task</h2>
          {error && <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg">{error}</p>}
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-700 mb-1">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="e.g., Revise Inter 2nd Year Ray Optics"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject
              </label>
              <select
                id="task-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-mins" className="block text-xs font-semibold text-slate-700 mb-1">
                Minutes
              </label>
              <input
                id="task-mins"
                type="number"
                min={5}
                max={240}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Deadline Date
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="task-time" className="block text-xs font-semibold text-slate-700 mb-1">
                Time
              </label>
              <input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="rounded border-slate-300 accent-blue-600"
            />
            <span>Show in-app study reminder when due</span>
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </form>

        {/* Task List */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">
              {viewMode === 'daily' ? 'Today’s Tasks' : 'All Scheduled Tasks'}
            </h2>
            <span className="text-xs font-mono text-slate-500">
              {completedCount}/{tasks.length} completed
            </span>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-600">No tasks in this view.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visibleTasks.map((task) => (
                <li key={task.id} className="py-3.5 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={`Toggle task "${task.title}"`}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600 cursor-pointer shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-950'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {task.subject} · {task.dueDate} at {task.dueTime} · {task.estimatedMinutes} min
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete task "${task.title}"`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
