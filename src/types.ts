export type AppSection =
  | 'landing'
  | 'dashboard'
  | 'tutor'
  | 'labs'
  | 'notes'
  | 'subjects'
  | 'quiz'
  | 'planner'
  | 'analytics'
  | 'profile';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type InterYear = 'Inter 1st Year' | 'Inter 2nd Year';

export interface StudentProfile {
  name: string;
  educationLevel: string;
  institution: string;
  stream: string;
  subjectsOfInterest: string[];
  learningGoals: string;
  avatarColor: string;
  dailyStudyTargetMinutes: number;
}

export interface LessonTopic {
  id: string;
  title: string;
  yearLevel?: InterYear;
  durationMinutes: number;
  objectives: string[];
  summary: string;
  keyFormulas: string[];
  practicePrompt: string;
  practiceAnswer: string;
  completed: boolean;
}

export interface SubjectChapter {
  id: string;
  title: string;
  topics: LessonTopic[];
}

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  description: string;
  accentHex: string;
  chapters: SubjectChapter[];
  revisionChecklist: string[];
  isCustom?: boolean;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  bookmarked: boolean;
  updatedAt: string;
  createdAt: string;
  lastOpenedAt: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  attachmentType?: 'pdf' | 'text';
}

export interface QuizQuestion {
  id: string;
  subject: string;
  yearLevel?: InterYear;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  subject: string;
  difficulty: DifficultyLevel;
  score: number;
  total: number;
  percentage: number;
  durationSeconds: number;
  completedAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  estimatedMinutes: number;
  priority: 'normal' | 'high';
  completed: boolean;
  reminderEnabled: boolean;
}

export interface ActivityLogEntry {
  date: string; // YYYY-MM-DD
  minutesStudied: number;
  lessonsCompleted: number;
  labsRun: number;
  quizzesTaken: number;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  level: DifficultyLevel;
  mode: 'explain' | 'steps' | 'examples' | 'summarize' | 'revision' | 'chat';
  source: 'gemini' | 'demo';
  timestamp: string;
}

export interface EdunovaState {
  profile: StudentProfile;
  subjects: SubjectItem[];
  notes: StudyNote[];
  quizHistory: QuizAttempt[];
  tasks: StudyTask[];
  activityLog: ActivityLogEntry[];
  labsCompletedIds: string[];
  tutorHistory: TutorMessage[];
}
