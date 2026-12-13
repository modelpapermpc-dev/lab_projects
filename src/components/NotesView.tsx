import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Edit3,
  FileText,
  FileUp,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { StudyNote } from '../types';

interface NotesViewProps {
  notes: StudyNote[];
  subjects: string[];
  selectedNoteId: string | null;
  onSelectNote: (id: string | null) => void;
  onSaveNote: (note: StudyNote) => void;
  onDeleteNote: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export function NotesView({
  notes,
  subjects,
  selectedNoteId,
  onSelectNote,
  onSaveNote,
  onDeleteNote,
  onToggleBookmark,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [subjectInput, setSubjectInput] = useState(subjects[0] || 'Physics');
  const [contentInput, setContentInput] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(undefined);
  const [attachmentType, setAttachmentType] = useState<'pdf' | 'text' | undefined>(undefined);
  const [formError, setFormError] = useState('');

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (subjectFilter !== 'All' && n.subject !== subjectFilter) return false;
      if (bookmarkedOnly && !n.bookmarked) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, subjectFilter, bookmarkedOnly]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) ?? filteredNotes[0] ?? null,
    [notes, selectedNoteId, filteredNotes]
  );

  const startNewNote = () => {
    setIsEditing(true);
    setEditingId(null);
    setTitleInput('');
    setSubjectInput(subjects[0] || 'Physics');
    setContentInput('');
    setAttachmentName(undefined);
    setAttachmentDataUrl(undefined);
    setAttachmentType(undefined);
    setFormError('');
  };

  const startEditNote = (note: StudyNote) => {
    setIsEditing(true);
    setEditingId(note.id);
    setTitleInput(note.title);
    setSubjectInput(note.subject);
    setContentInput(note.content);
    setAttachmentName(note.attachmentName);
    setAttachmentDataUrl(note.attachmentDataUrl);
    setAttachmentType(note.attachmentType);
    setFormError('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      setFormError('Please choose a PDF or text file under 2.5 MB for local browser storage.');
      return;
    }
    setFormError('');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const reader = new FileReader();
    reader.onload = () => {
      if (isPdf) {
        setAttachmentName(file.name);
        setAttachmentDataUrl(typeof reader.result === 'string' ? reader.result : undefined);
        setAttachmentType('pdf');
        if (!titleInput.trim()) setTitleInput(file.name.replace(/\.pdf$/i, ''));
        if (!contentInput.trim()) {
          setContentInput(`Uploaded PDF study handout: ${file.name}. Use the document reader below to review it.`);
        }
      } else {
        setAttachmentName(file.name);
        setAttachmentType('text');
        setAttachmentDataUrl(undefined);
        if (typeof reader.result === 'string') {
          setContentInput(reader.result);
        }
        if (!titleInput.trim()) setTitleInput(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    if (isPdf) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) {
      setFormError('Please enter a note title.');
      return;
    }
    if (!contentInput.trim() && !attachmentDataUrl) {
      setFormError('Please enter study note content or upload a PDF study file.');
      return;
    }

    const now = new Date().toISOString();
    const existing = editingId ? notes.find((n) => n.id === editingId) : undefined;
    const saved: StudyNote = {
      id: existing ? existing.id : `note-${Date.now()}`,
      title: titleInput.trim(),
      subject: subjectInput,
      content: contentInput.trim(),
      bookmarked: existing ? existing.bookmarked : false,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      lastOpenedAt: now,
      attachmentName,
      attachmentDataUrl,
      attachmentType,
    };

    onSaveNote(saved);
    onSelectNote(saved.id);
    setIsEditing(false);
    setFormError('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Smart Notes &amp; PDF Study Reader</h1>
          <p className="text-sm text-slate-600 mt-1">
            Create, organize, search, bookmark, and read uploaded PDF study handouts locally.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewNote}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Study Note</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search study notes"
            placeholder="Search notes by title, keyword, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          aria-label="Filter notes by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
        >
          <option value="All">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setBookmarkedOnly((b) => !b)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
            bookmarkedOnly
              ? 'bg-amber-50 border-amber-400 text-amber-900'
              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Bookmarked</span>
        </button>
      </div>

      {/* Main Split: Notes List + Document Reader / Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-2 max-h-[640px] overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <div className="py-10 text-center px-3">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">No matching notes found</p>
              <p className="text-xs text-slate-500 mt-1">Clear filters or create a new study note.</p>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const selected = !isEditing && activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    selected ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        onSelectNote(note.id);
                      }}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-slate-950 truncate">{note.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {note.subject} · {new Date(note.updatedAt).toLocaleDateString()}
                        {note.attachmentName ? ' · PDF' : ''}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(note.id)}
                      aria-label={`Bookmark note ${note.title}`}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        note.bookmarked ? 'text-amber-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={note.bookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Reader or Editor */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
          {isEditing ? (
            <form onSubmit={handleSaveSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-950">
                  {editingId ? 'Edit Study Note' : 'Create Study Note'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="note-title" className="block text-xs font-semibold text-slate-700 mb-1">
                    Note Title
                  </label>
                  <input
                    id="note-title"
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="e.g., Inter 2nd Year Ray Optics Formulas"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="note-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject
                  </label>
                  <select
                    id="note-subject"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    {subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="note-upload" className="block text-xs font-semibold text-slate-700 mb-1">
                  Attach Study PDF or Text Handout (Optional)
                </label>
                <label className="flex items-center gap-2.5 px-4 py-2.5 border border-dashed border-slate-300 rounded-xl hover:border-blue-500 cursor-pointer text-sm text-slate-600">
                  <FileUp className="w-4 h-4 text-blue-600" />
                  <span>{attachmentName ? `Attached: ${attachmentName}` : 'Choose a PDF or .txt file from device'}</span>
                  <input
                    id="note-upload"
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="note-content" className="block text-xs font-semibold text-slate-700 mb-1">
                  Note Content
                </label>
                <textarea
                  id="note-content"
                  rows={10}
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  placeholder="Write definitions, derivations, formulas, and key points..."
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </form>
          ) : activeNote ? (
            <article className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    {activeNote.subject} · Last updated {new Date(activeNote.updatedAt).toLocaleString()}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-950 mt-1">{activeNote.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditNote(activeNote)}
                    aria-label={`Edit note ${activeNote.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label={`Delete note ${activeNote.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="prose prose-slate max-w-none">
                <div className="whitespace-pre-wrap text-sm sm:text-base text-slate-700 leading-relaxed bg-[#f8fafc] border border-slate-200 rounded-xl p-5">
                  {activeNote.content}
                </div>
              </div>

              {activeNote.attachmentDataUrl && activeNote.attachmentType === 'pdf' && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-950">
                      PDF Document Reader: {activeNote.attachmentName}
                    </p>
                    <a
                      href={activeNote.attachmentDataUrl}
                      download={activeNote.attachmentName || 'study-material.pdf'}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Download PDF
                    </a>
                  </div>
                  <object
                    data={activeNote.attachmentDataUrl}
                    type="application/pdf"
                    className="w-full h-[420px] rounded-xl border border-slate-200"
                  >
                    <p className="text-xs text-slate-600 p-4 bg-slate-50 rounded-xl">
                      Inline PDF preview is not supported in this browser view. Use the Download PDF link above to open{' '}
                      {activeNote.attachmentName}.
                    </p>
                  </object>
                </div>
              )}
            </article>
          ) : (
            <div className="py-16 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h2 className="text-base font-semibold text-slate-950">Select or create a study note</h2>
              <p className="text-sm text-slate-500 mt-1">
                All notes and PDFs are stored locally on your device.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
