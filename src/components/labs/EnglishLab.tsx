import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { analyzeEnglishComposition } from '../../utils/calculations';

interface EnglishLabProps {
  englishExp: 'voice' | 'precis';
  setEnglishExp: (v: 'voice' | 'precis') => void;
  precisText: string;
  setPrecisText: (v: string) => void;
  onRecordLabRun: (labId: string, label: string) => void;
}

const VOICE_SAMPLES = [
  {
    id: 'v1',
    passive: 'The titration experiment was completed by Karthik in twenty minutes.',
    active: 'Karthik completed the titration experiment in twenty minutes.',
    rule: 'Make the performer ("Karthik") the grammatical subject and convert "was completed" to active simple past "completed".',
  },
  {
    id: 'v2',
    passive: 'The Ohm’s Law readings are recorded carefully by the laboratory students.',
    active: 'The laboratory students carefully record the Ohm’s Law readings.',
    rule: 'Move the plural agent ("the laboratory students") to subject position with present-tense active verb "record".',
  },
  {
    id: 'v3',
    passive: 'A concise précis must be written by every Inter candidate.',
    active: 'Every Inter candidate must write a concise précis.',
    rule: 'Keep the modal "must" and drop passive "be ... by" for crisp academic directness.',
  },
];

const SOURCE_PASSAGE =
  'Regular virtual laboratory practice enables remote students to test scientific principles safely from home without needing costly physical apparatus. When learners adjust voltage, acid molarity, or microscope focus themselves, abstract textbook equations transform into observable cause-and-effect relationships. Consistent daily reflection, combined with short timed quizzes and structured summary notes, builds lasting exam confidence across every intermediate science and mathematics subject.';

export function EnglishLab({
  englishExp,
  setEnglishExp,
  precisText,
  setPrecisText,
  onRecordLabRun,
}: EnglishLabProps) {
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [revealedActive, setRevealedActive] = useState<Record<string, boolean>>({});
  const [customDraft, setCustomDraft] = useState(
    'The virtual lab was completed by Aarav. Active phrasing makes essays clearer.'
  );

  const sample = VOICE_SAMPLES[selectedSampleIdx];
  const draftCheck = useMemo(() => analyzeEnglishComposition(customDraft, customDraft), [customDraft]);
  const precisMetrics = useMemo(
    () => analyzeEnglishComposition(SOURCE_PASSAGE, precisText),
    [precisText]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
        {[
          { id: 'voice' as const, label: 'Active Voice & Style Lab' },
          { id: 'precis' as const, label: 'Précis 1/3 Compression Studio' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setEnglishExp(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              englishExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {englishExp === 'voice' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Active vs. Passive Voice Transformer</h2>
                <p className="text-xs text-sky-200/80">TSBIE English I &amp; II Grammar Practice</p>
              </div>
              <button
                type="button"
                onClick={() => onRecordLabRun('english-voice', 'English: Active Voice Lab')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Record Practice</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {VOICE_SAMPLES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSampleIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    selectedSampleIdx === idx
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-white/10 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  Sentence {idx + 1}
                </button>
              ))}
            </div>

            <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-amber-300 mb-1">Passive Construction</p>
                <p className="text-base text-slate-100 leading-relaxed">{sample.passive}</p>
              </div>

              <div className="pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedActive((prev) => ({ ...prev, [sample.id]: !prev[sample.id] }))
                  }
                  className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                >
                  {revealedActive[sample.id] ? 'Hide Active Rewrite' : 'Reveal Active Rewrite'}
                </button>

                {revealedActive[sample.id] && (
                  <div className="mt-3 space-y-1.5 animate-fade-up">
                    <p className="text-xs font-semibold text-emerald-300">Active Form</p>
                    <p className="text-base font-semibold text-white">{sample.active}</p>
                    <p className="text-xs text-slate-400">{sample.rule}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-950">Live Passive-Voice Detector</h3>
            <p className="text-xs text-slate-600">
              Type or paste your own exam paragraph to scan for passive voice constructions and sentence rhythm.
            </p>
            <textarea
              aria-label="Draft sentence analyzer"
              rows={5}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">Words</p>
                <p className="text-lg font-bold font-mono tabular-nums text-slate-950">{draftCheck.precisWords}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">Sentences</p>
                <p className="text-lg font-bold font-mono tabular-nums text-slate-950">{draftCheck.sentenceCount}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">Passive Hits</p>
                <p
                  className={`text-lg font-bold font-mono tabular-nums ${
                    draftCheck.passiveMatches.length > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {draftCheck.passiveMatches.length}
                </p>
              </div>
            </div>
            {draftCheck.passiveMatches.length > 0 ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Detected passive phrasing: <strong className="font-mono">{draftCheck.passiveMatches.join(', ')}</strong>.
                Consider rewriting with a clear active subject.
              </p>
            ) : (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                Clear active voice throughout!
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-[#070d1f] text-white rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Original Comprehension Passage</h2>
                <p className="text-xs text-sky-200/80 font-mono">
                  {precisMetrics.sourceWords} words · Target précis ≤ {precisMetrics.targetMaxWords} words (1/3 rule)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRecordLabRun('english-precis', 'English: Précis Compression Lab')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Record Practice</span>
              </button>
            </div>
            <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-5 text-sm text-slate-200 leading-relaxed">
              {SOURCE_PASSAGE}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-950">Write Your Précis Summary</h3>
              <button
                type="button"
                onClick={() =>
                  setPrecisText(
                    'Virtual labs help remote students connect theory to real causes safely, while daily quizzes and notes solidify exam mastery.'
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Draft</span>
              </button>
            </div>
            <textarea
              aria-label="Précis summary editor"
              rows={6}
              value={precisText}
              onChange={(e) => setPrecisText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">Your Words</p>
                <p className="text-lg font-bold font-mono tabular-nums text-slate-950">
                  {precisMetrics.precisWords} / {precisMetrics.targetMaxWords}
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">Compression</p>
                <p className="text-lg font-bold font-mono tabular-nums text-blue-700">{precisMetrics.ratioPct}%</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] text-slate-500">1/3 Rule Check</p>
                <p className={`text-sm font-bold mt-1 ${precisMetrics.withinOneThird ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {precisMetrics.withinOneThird ? 'Within Target' : 'Trim Further'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
