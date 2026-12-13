import { useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { DashboardView } from './components/DashboardView';
import { LandingPage } from './components/LandingPage';
import { NotesView } from './components/NotesView';
import { PlannerView } from './components/PlannerView';
import { ProfileView } from './components/ProfileView';
import { QuizView } from './components/QuizView';
import { SubjectsView } from './components/SubjectsView';
import { TutorView } from './components/TutorView';
import { LabDomain, VirtualLabsView } from './components/VirtualLabsView';
import { WorkspaceShell } from './components/WorkspaceShell';
import type {
  AppSection,
  EdunovaState,
  InterYear,
  QuizAttempt,
  StudentProfile,
  StudyNote,
  StudyTask,
  TutorMessage,
} from './types';
import { createInitialState } from './data/seedData';
import {
  clearLabPreferences,
  loadEdunovaState,
  loadUiPreferences,
  recordTodayActivity,
  saveEdunovaState,
  saveUiPreferences,
} from './utils/storage';

interface ToastMessage {
  id: number;
  text: string;
}

export default function App() {
  const [state, setState] = useState<EdunovaState>(() => loadEdunovaState());
  const [initialUiPrefs] = useState(() => loadUiPreferences());
  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'dashboard';
    const viewParam = params.get('view') as AppSection | null;
    if (viewParam && ['landing', 'dashboard', 'tutor', 'labs', 'notes', 'subjects', 'quiz', 'planner', 'analytics', 'profile'].includes(viewParam)) {
      return viewParam;
    }
    return initialUiPrefs.activeSection;
  });

  const [activeLabDomain, setActiveLabDomain] = useState<LabDomain>(() => initialUiPrefs.activeLabDomain);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(() => initialUiPrefs.selectedNoteId);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(() => initialUiPrefs.selectedSubjectId);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveEdunovaState(state);
  }, [state]);

  useEffect(() => {
    saveUiPreferences({
      activeSection,
      activeLabDomain,
      selectedNoteId,
      selectedSubjectId,
    });
  }, [activeSection, activeLabDomain, selectedNoteId, selectedSubjectId]);

  const showToast = (text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const subjectNames = useMemo(() => state.subjects.map((s) => s.name), [state.subjects]);

  const handleNavigate = (section: AppSection = 'dashboard', labTab?: LabDomain) => {
    if (labTab) setActiveLabDomain(labTab);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNoteFromDashboard = (noteId: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, lastOpenedAt: now } : n)),
    }));
    setSelectedNoteId(noteId);
    setActiveSection('notes');
  };

  const handleSaveNote = (note: StudyNote) => {
    setState((prev) => {
      const exists = prev.notes.some((n) => n.id === note.id);
      return {
        ...prev,
        notes: exists ? prev.notes.map((n) => (n.id === note.id ? note : n)) : [note, ...prev.notes],
        activityLog: recordTodayActivity(prev.activityLog, { minutesStudied: 5 }),
      };
    });
    showToast(`Saved note "${note.title}"`);
  };

  const handleDeleteNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
    if (selectedNoteId === noteId) setSelectedNoteId(null);
    showToast('Study note deleted.');
  };

  const handleToggleBookmark = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, bookmarked: !n.bookmarked } : n)),
    }));
  };

  const handleToggleTopicComplete = (subjectId: string, chapterId: string, topicId: string) => {
    const targetSubject = state.subjects.find((s) => s.id === subjectId);
    const targetTopic = targetSubject?.chapters
      .find((c) => c.id === chapterId)
      ?.topics.find((t) => t.id === topicId);
    if (!targetTopic) return;
    const becomingDone = !targetTopic.completed;

    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) =>
        sub.id !== subjectId
          ? sub
          : {
              ...sub,
              chapters: sub.chapters.map((ch) =>
                ch.id !== chapterId
                  ? ch
                  : {
                      ...ch,
                      topics: ch.topics.map((tp) =>
                        tp.id === topicId ? { ...tp, completed: becomingDone } : tp
                      ),
                    }
              ),
            }
      ),
      activityLog: becomingDone
        ? recordTodayActivity(prev.activityLog, {
            minutesStudied: 15,
            lessonsCompleted: 1,
          })
        : prev.activityLog,
    }));
    showToast(becomingDone ? 'Lesson marked completed (+15m study logged)' : 'Lesson marked pending');
  };

  const handleAddSubject = (name: string, code: string, description: string) => {
    const newId = `sub-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          id: newId,
          name,
          code,
          description,
          accentHex: '#2563eb',
          isCustom: true,
          revisionChecklist: ['Review core definitions and practice problems'],
          chapters: [
            {
              id: `${newId}-ch1`,
              title: 'Chapter 1: Core Foundations',
              topics: [],
            },
          ],
        },
      ],
    }));
    setSelectedSubjectId(newId);
    showToast(`Added subject "${name}"`);
  };

  const handleAddTopic = (subjectId: string, title: string, yearLevel: InterYear, summary: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const firstChap = sub.chapters[0];
        const newTopic = {
          id: `topic-${Date.now()}`,
          title,
          yearLevel,
          durationMinutes: 20,
          objectives: ['Understand key concepts and apply them in practice'],
          summary,
          keyFormulas: [],
          practicePrompt: '',
          practiceAnswer: '',
          completed: false,
        };
        if (!firstChap) {
          return {
            ...sub,
            chapters: [{ id: `ch-${Date.now()}`, title: 'Chapter 1', topics: [newTopic] }],
          };
        }
        return {
          ...sub,
          chapters: sub.chapters.map((ch, idx) =>
            idx === 0 ? { ...ch, topics: [...ch.topics, newTopic] } : ch
          ),
        };
      }),
    }));
    showToast(`Added topic "${title}"`);
  };

  const handleRecordQuizAttempt = (attempt: QuizAttempt) => {
    setState((prev) => ({
      ...prev,
      quizHistory: [attempt, ...prev.quizHistory],
      activityLog: recordTodayActivity(prev.activityLog, {
        minutesStudied: Math.max(5, Math.round(attempt.durationSeconds / 60)),
        quizzesTaken: 1,
      }),
    }));
    showToast(`Quiz scored ${attempt.percentage}% (${attempt.score}/${attempt.total})`);
  };

  const handleAddTask = (task: StudyTask) => {
    setState((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
    showToast(`Scheduled "${task.title}"`);
  };

  const handleToggleTask = (taskId: string) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const becomingDone = !target.completed;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: becomingDone } : t)),
      activityLog: becomingDone
        ? recordTodayActivity(prev.activityLog, { minutesStudied: 10 })
        : prev.activityLog,
    }));
    showToast(becomingDone ? 'Task completed (+10m study logged)' : 'Task marked pending');
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast('Task removed from planner.');
  };

  const handleSaveProfile = (profile: StudentProfile) => {
    setState((prev) => ({ ...prev, profile }));
    showToast('Student profile updated.');
  };

  const handleResetProgress = () => {
    const fresh = createInitialState();
    clearLabPreferences();
    setSelectedNoteId(null);
    setSelectedSubjectId(null);
    setState((prev) => ({
      ...fresh,
      profile: prev.profile,
    }));
    showToast('Study progress and streak reset to zero.');
  };

  const handleRecordLabRun = (labId: string, label: string) => {
    setState((prev) => ({
      ...prev,
      labsCompletedIds: prev.labsCompletedIds.includes(labId)
        ? prev.labsCompletedIds
        : [...prev.labsCompletedIds, labId],
      activityLog: recordTodayActivity(prev.activityLog, {
        minutesStudied: 10,
        labsRun: 1,
      }),
    }));
    showToast(`Experiment recorded: ${label}`);
  };

  const handleAppendTutorMessages = (msgs: TutorMessage[]) => {
    setState((prev) => ({
      ...prev,
      tutorHistory: [...prev.tutorHistory, ...msgs],
      activityLog: recordTodayActivity(prev.activityLog, { minutesStudied: 5 }),
    }));
  };

  return (
    <>
      {activeSection === 'landing' ? (
        <LandingPage onEnterWorkspace={handleNavigate} />
      ) : (
        <WorkspaceShell
          activeSection={activeSection}
          onSelectSection={(sec) => handleNavigate(sec)}
          profile={state.profile}
        >
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              onNavigate={handleNavigate}
              onOpenNote={handleOpenNoteFromDashboard}
              onToggleTask={handleToggleTask}
              onOpenSubjectTopic={(subId) => {
                setSelectedSubjectId(subId);
                setActiveSection('subjects');
              }}
            />
          )}

          {activeSection === 'tutor' && (
            <TutorView
              subjects={subjectNames}
              history={state.tutorHistory}
              onAppendMessages={handleAppendTutorMessages}
            />
          )}

          {activeSection === 'labs' && (
            <VirtualLabsView
              initialDomain={activeLabDomain}
              completedLabIds={state.labsCompletedIds}
              onDomainChange={setActiveLabDomain}
              onRecordLabRun={handleRecordLabRun}
            />
          )}

          {activeSection === 'notes' && (
            <NotesView
              notes={state.notes}
              subjects={subjectNames}
              selectedNoteId={selectedNoteId}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                if (id) {
                  const now = new Date().toISOString();
                  setState((prev) => ({
                    ...prev,
                    notes: prev.notes.map((n) => (n.id === id ? { ...n, lastOpenedAt: now } : n)),
                  }));
                }
              }}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {activeSection === 'subjects' && (
            <SubjectsView
              subjects={state.subjects}
              selectedSubjectId={selectedSubjectId}
              onSelectSubject={setSelectedSubjectId}
              onToggleTopicComplete={handleToggleTopicComplete}
              onAddSubject={handleAddSubject}
              onAddTopic={handleAddTopic}
            />
          )}

          {activeSection === 'quiz' && (
            <QuizView
              subjects={subjectNames}
              quizHistory={state.quizHistory}
              onRecordQuizAttempt={handleRecordQuizAttempt}
            />
          )}

          {activeSection === 'planner' && (
            <PlannerView
              tasks={state.tasks}
              subjects={subjectNames}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeSection === 'analytics' && <AnalyticsView state={state} />}

          {activeSection === 'profile' && (
            <ProfileView
              profile={state.profile}
              availableSubjects={subjectNames}
              onSaveProfile={handleSaveProfile}
              onResetProgress={handleResetProgress}
            />
          )}
        </WorkspaceShell>
      )}

      {/* Lightweight Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="bg-[#070d1f] text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg border border-blue-900/60 animate-fade-up"
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
