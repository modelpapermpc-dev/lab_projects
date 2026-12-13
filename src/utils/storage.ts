import { createInitialState, getTodayIso } from '../data/seedData';
import type { ActivityLogEntry, EdunovaState } from '../types';

const STORAGE_KEY = 'edunova_ai_workspace_v1';

export function loadEdunovaState(): EdunovaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<EdunovaState>;
    const fallback = createInitialState();
    return {
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length > 0 ? parsed.subjects : fallback.subjects,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : fallback.quizHistory,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      activityLog: Array.isArray(parsed.activityLog) && parsed.activityLog.length > 0 ? parsed.activityLog : fallback.activityLog,
      labsCompletedIds: Array.isArray(parsed.labsCompletedIds) ? parsed.labsCompletedIds : fallback.labsCompletedIds,
      tutorHistory: Array.isArray(parsed.tutorHistory) && parsed.tutorHistory.length > 0 ? parsed.tutorHistory : fallback.tutorHistory,
    };
  } catch {
    return createInitialState();
  }
}

export function saveEdunovaState(state: EdunovaState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota overflow if large PDF attachments exceed localStorage cap
  }
}

export function recordTodayActivity(
  activityLog: ActivityLogEntry[],
  delta: Partial<Omit<ActivityLogEntry, 'date'>>
): ActivityLogEntry[] {
  const today = getTodayIso();
  const existing = activityLog.find((entry) => entry.date === today);
  if (existing) {
    return activityLog.map((entry) =>
      entry.date === today
        ? {
            ...entry,
            minutesStudied: entry.minutesStudied + (delta.minutesStudied ?? 0),
            lessonsCompleted: entry.lessonsCompleted + (delta.lessonsCompleted ?? 0),
            labsRun: entry.labsRun + (delta.labsRun ?? 0),
            quizzesTaken: entry.quizzesTaken + (delta.quizzesTaken ?? 0),
          }
        : entry
    );
  }
  return [
    ...activityLog,
    {
      date: today,
      minutesStudied: delta.minutesStudied ?? 0,
      lessonsCompleted: delta.lessonsCompleted ?? 0,
      labsRun: delta.labsRun ?? 0,
      quizzesTaken: delta.quizzesTaken ?? 0,
    },
  ];
}
