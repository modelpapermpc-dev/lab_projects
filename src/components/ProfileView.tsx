import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { StudentProfile } from '../types';
import { getInitials } from '../utils/calculations';

interface ProfileViewProps {
  profile: StudentProfile;
  availableSubjects: string[];
  onSaveProfile: (profile: StudentProfile) => void;
  onResetProgress: () => void;
}

const AVATAR_COLORS = ['#2563eb', '#0284c7', '#4f46e5', '#059669', '#d97706', '#070d1f'];

export function ProfileView({ profile, availableSubjects, onSaveProfile, onResetProgress }: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [educationLevel, setEducationLevel] = useState(profile.educationLevel);
  const [institution, setInstitution] = useState(profile.institution);
  const [stream, setStream] = useState(profile.stream || 'MPC (Mathematics, Physics, Chemistry)');
  const [learningGoals, setLearningGoals] = useState(profile.learningGoals);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [dailyTarget, setDailyTarget] = useState(profile.dailyStudyTargetMinutes);
  const [interests, setInterests] = useState<string[]>(profile.subjectsOfInterest);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleInterest = (subject: string) => {
    setInterests((prev) => (prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Student name cannot be empty.');
      return;
    }
    if (!institution.trim()) {
      setError('Please enter your school or junior college name.');
      return;
    }
    if (!Number.isFinite(dailyTarget) || dailyTarget < 15 || dailyTarget > 360) {
      setError('Daily study target must be between 15 and 360 minutes.');
      return;
    }
    setError('');
    onSaveProfile({
      name: name.trim(),
      educationLevel,
      institution: institution.trim(),
      stream,
      subjectsOfInterest: interests,
      learningGoals: learningGoals.trim() || 'Stay consistent with daily lessons and virtual labs.',
      avatarColor,
      dailyStudyTargetMinutes: Math.round(dailyTarget),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
          style={{ backgroundColor: avatarColor }}
        >
          {getInitials(name)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Student Profile</h1>
          <p className="text-sm text-slate-600">
            Stored locally in your browser. Personalizes your dashboard, goals, and study recommendations.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
        {savedNotice && (
          <div className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile saved locally.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Student Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="profile-level" className="block text-xs font-semibold text-slate-700 mb-1">
              Education Level
            </label>
            <select
              id="profile-level"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl bg-white"
            >
              <option value="Telangana Inter 1st Year (TSBIE)">Telangana Inter 1st Year (TSBIE)</option>
              <option value="Telangana Inter 2nd Year (TSBIE)">Telangana Inter 2nd Year (TSBIE)</option>
              <option value="Telangana Inter 1st & 2nd Year (TSBIE)">Telangana Inter 1st &amp; 2nd Year (TSBIE)</option>
              <option value="High School (Classes 9–10)">High School (Classes 9–10)</option>
              <option value="Undergraduate STEM">Undergraduate STEM</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-inst" className="block text-xs font-semibold text-slate-700 mb-1">
              College / School
            </label>
            <input
              id="profile-inst"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="profile-stream" className="block text-xs font-semibold text-slate-700 mb-1">
              Intermediate Stream
            </label>
            <select
              id="profile-stream"
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl bg-white"
            >
              <option value="MPC (Mathematics, Physics, Chemistry)">MPC (Mathematics, Physics, Chemistry)</option>
              <option value="BiPC (Biology, Physics, Chemistry)">BiPC (Biology, Physics, Chemistry)</option>
              <option value="MEC / CEC">MEC / CEC</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label htmlFor="profile-target" className="block text-xs font-semibold text-slate-700 mb-1">
              Daily Study Target (minutes)
            </label>
            <input
              id="profile-target"
              type="number"
              min={15}
              max={360}
              value={Number.isNaN(dailyTarget) ? '' : dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value === '' ? NaN : Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1.5">Avatar Accent Color</p>
            <div className="flex items-center gap-2.5">
              {AVATAR_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select color ${hex}`}
                  onClick={() => setAvatarColor(hex)}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                    avatarColor === hex ? 'border-slate-950 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">Subjects of Interest</p>
          <div className="flex flex-wrap gap-2">
            {availableSubjects.map((sub) => {
              const selected = interests.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => toggleInterest(sub)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#070d1f] text-white border-[#070d1f]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="profile-goals" className="block text-xs font-semibold text-slate-700 mb-1">
            Learning Goals
          </label>
          <textarea
            id="profile-goals"
            rows={3}
            value={learningGoals}
            onChange={(e) => setLearningGoals(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Study Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">Reset streak, lessons, labs &amp; quizzes to 0?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
