import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Eye, EyeOff, Plus } from 'lucide-react';
import type { InterYear, SubjectItem } from '../types';

interface SubjectsViewProps {
  subjects: SubjectItem[];
  selectedSubjectId: string | null;
  onSelectSubject: (id: string) => void;
  onToggleTopicComplete: (subjectId: string, chapterId: string, topicId: string) => void;
  onAddSubject: (name: string, code: string, description: string) => void;
  onAddTopic: (subjectId: string, title: string, yearLevel: InterYear, summary: string) => void;
}

export function SubjectsView({
  subjects,
  selectedSubjectId,
  onSelectSubject,
  onToggleTopicComplete,
  onAddSubject,
  onAddTopic,
}: SubjectsViewProps) {
  const [yearFilter, setYearFilter] = useState<'All' | InterYear>('All');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [subError, setSubError] = useState('');

  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicYear, setNewTopicYear] = useState<InterYear>('Inter 1st Year');
  const [newTopicSummary, setNewTopicSummary] = useState('');
  const [topicError, setTopicError] = useState('');

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0] ?? null,
    [subjects, selectedSubjectId]
  );

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !newSubDesc.trim()) {
      setSubError('Please enter both subject name and description.');
      return;
    }
    onAddSubject(newSubName.trim(), newSubCode.trim() || 'CUSTOM', newSubDesc.trim());
    setNewSubName('');
    setNewSubCode('');
    setNewSubDesc('');
    setSubError('');
    setShowAddSubject(false);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject) return;
    if (!newTopicTitle.trim() || !newTopicSummary.trim()) {
      setTopicError('Please enter a topic title and study summary.');
      return;
    }
    onAddTopic(activeSubject.id, newTopicTitle.trim(), newTopicYear, newTopicSummary.trim());
    setNewTopicTitle('');
    setNewTopicSummary('');
    setTopicError('');
    setShowAddTopic(false);
  };

  const visibleTopicCount = useMemo(() => {
    if (!activeSubject) return 0;
    return activeSubject.chapters.reduce((acc, c) => {
      return (
        acc +
        c.topics.filter((t) => yearFilter === 'All' || !t.yearLevel || t.yearLevel === yearFilter).length
      );
    }, 0);
  }, [activeSubject, yearFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Subject Library · TSBIE Inter 1st &amp; 2nd Year</h1>
          <p className="text-sm text-slate-600 mt-1">
            Explore structured chapters, formulas, practice questions, and revision checklists, or add your own topics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {(['All', 'Inter 1st Year', 'Inter 2nd Year'] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  yearFilter === yr ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddSubject((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subject</span>
          </button>
        </div>
      </div>

      {showAddSubject && (
        <form onSubmit={handleCreateSubject} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-950">Add Custom Subject</h2>
          {subError && <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg">{subError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Subject name (e.g., Sanskrit / Economics)"
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="text"
              placeholder="Code (e.g., TSBIE ECO I)"
              value={newSubCode}
              onChange={(e) => setNewSubCode(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="text"
              placeholder="Short syllabus description"
              value={newSubDesc}
              onChange={(e) => setNewSubDesc(e.target.value)}
              className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddSubject(false)} className="px-3 py-1.5 text-xs font-medium text-slate-600 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">
              Save Subject
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Selector List */}
        <div className="lg:col-span-4 space-y-2.5">
          {subjects.map((sub) => {
            const total = sub.chapters.reduce((acc, c) => acc + c.topics.length, 0);
            const done = sub.chapters.reduce((acc, c) => acc + c.topics.filter((t) => t.completed).length, 0);
            const active = activeSubject?.id === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubject(sub.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active ? 'bg-[#070d1f] text-white border-[#070d1f]' : 'bg-white text-slate-950 border-slate-200 hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{sub.name}</p>
                  <span className={`text-xs font-mono tabular-nums ${active ? 'text-sky-300' : 'text-slate-500'}`}>
                    {done}/{total}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${active ? 'text-sky-200/75' : 'text-slate-500'}`}>{sub.code}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Subject Curriculum */}
        <div className="lg:col-span-8 space-y-5">
          {activeSubject && (
            <>
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-700">{activeSubject.code}</p>
                    <h2 className="text-2xl font-bold text-slate-950 mt-0.5">{activeSubject.name}</h2>
                    <p className="text-sm text-slate-600 mt-1">{activeSubject.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddTopic((t) => !t)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Topic</span>
                  </button>
                </div>

                {showAddTopic && (
                  <form onSubmit={handleCreateTopic} className="mt-5 pt-5 border-t border-slate-100 space-y-3">
                    {topicError && <p className="text-xs text-rose-700 bg-rose-50 p-2 rounded-lg">{topicError}</p>}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Topic title"
                        value={newTopicTitle}
                        onChange={(e) => setNewTopicTitle(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-xl"
                      />
                      <select
                        value={newTopicYear}
                        onChange={(e) => setNewTopicYear(e.target.value as InterYear)}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                      >
                        <option value="Inter 1st Year">Inter 1st Year</option>
                        <option value="Inter 2nd Year">Inter 2nd Year</option>
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Key concepts and study summary..."
                      value={newTopicSummary}
                      onChange={(e) => setNewTopicSummary(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                    />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setShowAddTopic(false)} className="px-3 py-1.5 text-xs text-slate-600 cursor-pointer">
                        Cancel
                      </button>
                      <button type="submit" className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer">
                        Add Topic
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {visibleTopicCount === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
                  <BookOpen className="w-8 h-8 text-sky-500 mx-auto" />
                  <h3 className="text-base font-bold text-slate-950">No topics match this filter</h3>
                  <p className="text-sm text-slate-600">
                    {yearFilter !== 'All'
                      ? `No ${yearFilter} topics are currently listed under ${activeSubject.name}.`
                      : `No topics have been added to ${activeSubject.name} yet.`}
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-1">
                    {yearFilter !== 'All' && (
                      <button
                        type="button"
                        onClick={() => setYearFilter('All')}
                        className="px-4 py-2 text-xs font-semibold text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                      >
                        Show All Years
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAddTopic(true)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
                    >
                      Add First Topic
                    </button>
                  </div>
                </div>
              ) : (
                activeSubject.chapters.map((chapter) => {
                  const visibleTopics = chapter.topics.filter(
                    (t) => yearFilter === 'All' || !t.yearLevel || t.yearLevel === yearFilter
                  );
                  if (visibleTopics.length === 0) return null;

                  return (
                    <div key={chapter.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                      <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                        <span>{chapter.title}</span>
                      </h3>

                      <div className="space-y-4 divide-y divide-slate-100">
                        {visibleTopics.map((topic) => {
                          const answerShown = Boolean(revealedAnswers[topic.id]);
                          return (
                            <div key={topic.id} className="pt-4 first:pt-0 space-y-3">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="text-xs text-slate-500">
                                    {topic.yearLevel || 'Core'} · {topic.durationMinutes} min study
                                  </p>
                                  <h4 className="text-base font-semibold text-slate-950 mt-0.5">{topic.title}</h4>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onToggleTopicComplete(activeSubject.id, chapter.id, topic.id)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                    topic.completed
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                                  }`}
                                >
                                  {topic.completed ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Completed</span>
                                    </>
                                  ) : (
                                    <>
                                      <Circle className="w-3.5 h-3.5" />
                                      <span>Mark Complete</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {topic.objectives.length > 0 && (
                                <ul className="text-xs text-slate-600 list-disc pl-5 space-y-0.5">
                                  {topic.objectives.map((obj, idx) => (
                                    <li key={idx}>{obj}</li>
                                  ))}
                                </ul>
                              )}

                              <p className="text-sm text-slate-700 leading-relaxed">{topic.summary}</p>

                              {topic.keyFormulas.length > 0 && (
                                <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-3 font-mono text-xs text-blue-900 space-y-1">
                                  {topic.keyFormulas.map((f, idx) => (
                                    <div key={idx}>{f}</div>
                                  ))}
                                </div>
                              )}

                              {topic.practicePrompt && (
                                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3.5 text-xs space-y-2">
                                  <p className="font-semibold text-slate-950">Practice Question: {topic.practicePrompt}</p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedAnswers((prev) => ({ ...prev, [topic.id]: !prev[topic.id] }))
                                    }
                                    className="inline-flex items-center gap-1 text-blue-700 font-semibold cursor-pointer"
                                  >
                                    {answerShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    <span>{answerShown ? 'Hide Solution' : 'Check Solution'}</span>
                                  </button>
                                  {answerShown && (
                                    <p className="text-slate-700 pt-1 border-t border-blue-100">{topic.practiceAnswer}</p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}

              {activeSubject.revisionChecklist.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-slate-950 mb-3">Exam Revision Checklist</h3>
                  <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                    {activeSubject.revisionChecklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
