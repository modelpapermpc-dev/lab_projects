import { createInitialState, getTodayIso } from '../data/seedData';
import type { ActivityLogEntry, AppSection, EdunovaState } from '../types';

const STORAGE_KEY = 'edunova_ai_workspace_v2';
const UI_PREFS_KEY = 'edunova_ui_prefs_v2';
const LAB_PREFS_KEY = 'edunova_lab_prefs_v2';

export interface UiPreferences {
  activeSection: AppSection;
  activeLabDomain: 'math' | 'physics' | 'chemistry' | 'biology' | 'cs' | 'electronics' | 'english';
  selectedNoteId: string | null;
  selectedSubjectId: string | null;
}

export interface LabWorkspacePreferences {
  mathExp?: 'quadratic' | 'matrix';
  quadA?: number;
  quadB?: number;
  quadC?: number;
  tangentX?: number;
  matA?: number;
  matB?: number;
  matC?: number;
  matD?: number;
  physicsExp?: 'ohms' | 'pendulum' | 'optics';
  voltage?: number;
  resistance?: number;
  pendulumLength?: number;
  pendulumGravity?: number;
  pendulumAngle?: number;
  incidentAngle?: number;
  mediumN1?: number;
  mediumN2?: number;
  chemExp?: 'titration' | 'ph' | 'reactions';
  acidMl?: number;
  baseMl?: number;
  acidMolarity?: number;
  baseMolarity?: number;
  selectedPHValue?: number;
  selectedReaction?: 'neutralization' | 'effervescence' | 'precipitation';
  bioExp?: 'microscope' | 'cell' | 'anatomy';
  specimen?: 'onion' | 'cheek' | 'stomata' | 'blood';
  objectivePower?: 4 | 10 | 40 | 100;
  fineFocus?: number;
  lightIntensity?: number;
  selectedOrganelle?: 'nucleus' | 'mitochondria' | 'chloroplast' | 'vacuole' | 'membrane';
  selectedOrgan?: 'heart' | 'lungs' | 'brain' | 'stomach';
  heartRateBpm?: number;
  csExp?: 'html' | 'python' | 'algorithm';
  htmlCode?: string;
  pythonCode?: string;
  searchTarget?: number;
  elecExp?: 'led' | 'resistor' | 'network';
  ledSupplyV?: number;
  ledForwardV?: number;
  ledResistorOhms?: number;
  band1?: number;
  band2?: number;
  bandMult?: number;
  tolerance?: string;
  networkMode?: 'series' | 'parallel';
  r1Val?: number;
  r2Val?: number;
  netSupplyV?: number;
  englishExp?: 'voice' | 'precis';
  precisText?: string;
}

const VALID_SECTIONS: AppSection[] = [
  'landing',
  'dashboard',
  'tutor',
  'labs',
  'notes',
  'subjects',
  'quiz',
  'planner',
  'analytics',
  'profile',
];

const VALID_LAB_DOMAINS = ['math', 'physics', 'chemistry', 'biology', 'cs', 'electronics', 'english'] as const;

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
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : fallback.activityLog,
      labsCompletedIds: Array.isArray(parsed.labsCompletedIds) ? parsed.labsCompletedIds : fallback.labsCompletedIds,
      tutorHistory: Array.isArray(parsed.tutorHistory) ? parsed.tutorHistory : fallback.tutorHistory,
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

export function loadUiPreferences(): UiPreferences {
  const defaults: UiPreferences = {
    activeSection: 'landing',
    activeLabDomain: 'physics',
    selectedNoteId: null,
    selectedSubjectId: null,
  };
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UiPreferences>;
    return {
      activeSection:
        parsed.activeSection && VALID_SECTIONS.includes(parsed.activeSection)
          ? parsed.activeSection
          : defaults.activeSection,
      activeLabDomain:
        parsed.activeLabDomain && VALID_LAB_DOMAINS.includes(parsed.activeLabDomain)
          ? parsed.activeLabDomain
          : defaults.activeLabDomain,
      selectedNoteId: typeof parsed.selectedNoteId === 'string' ? parsed.selectedNoteId : null,
      selectedSubjectId: typeof parsed.selectedSubjectId === 'string' ? parsed.selectedSubjectId : null,
    };
  } catch {
    return defaults;
  }
}

export function saveUiPreferences(prefs: UiPreferences): void {
  try {
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadLabPreferences(): LabWorkspacePreferences {
  try {
    const raw = window.localStorage.getItem(LAB_PREFS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as LabWorkspacePreferences;
  } catch {
    return {};
  }
}

export function saveLabPreferences(prefs: LabWorkspacePreferences): void {
  try {
    window.localStorage.setItem(LAB_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function clearLabPreferences(): void {
  try {
    window.localStorage.removeItem(LAB_PREFS_KEY);
  } catch {
    // Ignore storage errors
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
