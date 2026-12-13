import React, { useEffect, useRef, useState } from 'react';
import { Info, Send, Sparkles } from 'lucide-react';
import type { DifficultyLevel, TutorMessage } from '../types';
import { generateDemoTutorReply } from '../utils/tutorFallback';

interface TutorViewProps {
  subjects: string[];
  history: TutorMessage[];
  onAppendMessages: (msgs: TutorMessage[]) => void;
}

const SUGGESTED_QUESTIONS = [
  "Explain Ohm's Law with a worked 12V circuit example",
  'How do I calculate pH for an acid-base neutralization?',
  'Compare plant and animal cell organelles for Inter Biology',
  'Explain quadratic discriminant and solve x² - 5x + 6 = 0',
];

export function TutorView({ subjects, history, onAppendMessages }: TutorViewProps) {
  const [subject, setSubject] = useState(subjects[0] || 'Physics');
  const [level, setLevel] = useState<DifficultyLevel>('intermediate');
  const [mode, setMode] = useState<TutorMessage['mode']>('explain');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [geminiConnected, setGeminiConnected] = useState<boolean | null>(null);
  const [statusNote, setStatusNote] = useState('Checking AI tutor connection...');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history.length, loading]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/tutor/status')
      .then((res) => res.json())
      .then((data: { geminiConnected?: boolean; tierNote?: string }) => {
        if (!cancelled) {
          setGeminiConnected(Boolean(data.geminiConnected));
          setStatusNote(
            data.tierNote ||
              'Offline Demo Mode active — instant built-in explanations with zero paid API usage.'
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGeminiConnected(false);
          setStatusNote('Offline Demo Mode active — server connection unavailable.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const sendPrompt = async (customText?: string) => {
    if (loading) return;
    const promptText = (customText ?? input).trim();
    if (!promptText) {
      setError('Please enter a question or pick a suggested question below.');
      return;
    }
    setError('');
    setInput('');

    const userMsg: TutorMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: promptText,
      level,
      mode,
      source: geminiConnected ? 'gemini' : 'demo',
      timestamp: new Date().toISOString(),
    };

    if (!geminiConnected) {
      const demoReply = generateDemoTutorReply(promptText, level, mode, subject);
      const botMsg: TutorMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        content: demoReply,
        level,
        mode,
        source: 'demo',
        timestamp: new Date().toISOString(),
      };
      onAppendMessages([userMsg, botMsg]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: promptText, level, mode, subject }),
      });
      const data = (await res.json()) as { reply?: string; error?: string; connected?: boolean };
      if (!res.ok || !data.reply) {
        const reason = data.error || 'Live AI service unavailable.';
        setGeminiConnected(false);
        setStatusNote(reason);
        const fallbackMsg: TutorMessage = {
          id: `msg-a-${Date.now() + 1}`,
          role: 'assistant',
          content: `${reason}\n\n${generateDemoTutorReply(promptText, level, mode, subject)}`,
          level,
          mode,
          source: 'demo',
          timestamp: new Date().toISOString(),
        };
        onAppendMessages([userMsg, fallbackMsg]);
      } else {
        const botMsg: TutorMessage = {
          id: `msg-a-${Date.now() + 1}`,
          role: 'assistant',
          content: data.reply,
          level,
          mode,
          source: 'gemini',
          timestamp: new Date().toISOString(),
        };
        onAppendMessages([userMsg, botMsg]);
      }
    } catch {
      const fallbackMsg: TutorMessage = {
        id: `msg-a-${Date.now() + 1}`,
        role: 'assistant',
        content: generateDemoTutorReply(promptText, level, mode, subject),
        level,
        mode,
        source: 'demo',
        timestamp: new Date().toISOString(),
      };
      onAppendMessages([userMsg, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header + Honest Connection Status */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <span>Nova AI Tutor</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Clear explanations, worked steps, examples, summaries, and revision questions for Inter 1st &amp; 2nd Year.
            </p>
          </div>
          <span className="text-xs font-medium text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg shrink-0">
            {geminiConnected ? 'Gemini Free-Tier Connected' : 'Offline Demo Mode'}
          </span>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <span>{statusNote}</span>
        </div>

        {/* Subject + Simple/Detailed Depth + Mode Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="tutor-subject" className="block text-xs font-semibold text-slate-700 mb-1">
              Subject
            </label>
            <select
              id="tutor-subject"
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
            <p className="text-xs font-semibold text-slate-700 mb-1">Explanation Depth</p>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
              {([
                { id: 'beginner' as const, label: 'Simple' },
                { id: 'intermediate' as const, label: 'Standard' },
                { id: 'advanced' as const, label: 'Detailed' },
              ]).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setLevel(lvl.id)}
                  className={`py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                    level === lvl.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="tutor-mode" className="block text-xs font-semibold text-slate-700 mb-1">
              Answer Format
            </label>
            <select
              id="tutor-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as TutorMessage['mode'])}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
            >
              <option value="explain">Explain Concept</option>
              <option value="steps">Step-by-Step Solution</option>
              <option value="examples">Worked Examples</option>
              <option value="summarize">Topic Summary</option>
              <option value="revision">Revision Questions</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chat Conversation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {history.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {msg.role === 'assistant' && (
                  <p className="text-[11px] font-semibold text-blue-700 mb-1">
                    Nova Tutor · {msg.source === 'gemini' ? 'Gemini' : 'Demo Mode'}
                  </p>
                )}
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500 italic">Nova is preparing your explanation...</div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggested Questions */}
        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2">Suggested Inter Questions</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(q)}
                className="text-left px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 disabled:opacity-60 text-xs text-slate-700 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Large Question Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt();
          }}
          className="space-y-2"
        >
          {error && <p className="text-xs text-rose-700">{error}</p>}
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="tutor-question" className="sr-only">
              Ask Nova AI Tutor a question
            </label>
            <input
              id="tutor-question"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any Physics, Chemistry, Maths, Biology, CS, or English question..."
              className="flex-1 px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl whitespace-nowrap cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Ask Nova</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
