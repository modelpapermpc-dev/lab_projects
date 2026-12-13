import React, { useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FlaskConical,
  GraduationCap,
  Microscope,
  Sparkles,
} from 'lucide-react';
import type { AppSection } from '../types';
import type { LabDomain } from './VirtualLabsView';

interface LandingPageProps {
  onEnterWorkspace: (target?: AppSection, labTab?: LabDomain) => void;
}

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

function ImageWithFallback({ src, alt, fallbackTitle, className = '' }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#060b18] via-[#0b1426] to-blue-900 text-white p-6 ${className}`}
      >
        <Atom className="w-10 h-10 text-sky-300 mb-3" />
        <p className="text-sm font-medium text-sky-100 text-center">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function LandingPage({ onEnterWorkspace }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#060b18] text-white flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#060b18]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 font-display"
          >
            EDUNOVA <span className="text-sky-400">AI</span>
          </a>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#virtual-labs" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Virtual Labs
            </a>
            <button
              type="button"
              onClick={() => onEnterWorkspace('subjects')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inter Subjects
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('tutor')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Tutor
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('quiz')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Quizzes
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-blue-950/50"
            >
              Start Learning
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Cinematic Hero Section */}
        <section className="relative overflow-hidden bg-[#060b18] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-blue-600/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-20 right-0 w-[440px] h-[440px] rounded-full bg-sky-600/20 blur-3xl"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="animate-particle absolute top-16 left-[12%] w-1.5 h-1.5 rounded-full bg-sky-400/55" />
            <span
              className="animate-particle absolute top-40 left-[44%] w-2 h-2 rounded-full bg-blue-400/45"
              style={{ animationDelay: '1.8s' }}
            />
            <span
              className="animate-particle absolute bottom-24 left-[28%] w-1.5 h-1.5 rounded-full bg-amber-300/45"
              style={{ animationDelay: '3.2s' }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center animate-fade-up">
              <p className="text-sm font-medium text-sky-300 mb-3">
                EDUNOVA AI · Built for Telangana Inter 1st &amp; 2nd Year Students
              </p>
              <h1
                className="font-bold tracking-tight text-white headline-balance mb-5"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)', lineHeight: 1.06 }}
              >
                Your Classroom.{' '}
                <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
                  Without Limits.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                Learn smarter, explore virtual labs across all subjects, and master every concept from anywhere. Designed
                for TSBIE Intermediate MPC &amp; BiPC learners studying at home—free-tier ready and offline-friendly.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 rounded-xl shadow-lg shadow-blue-950/60 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('labs', 'math')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-medium text-slate-100 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-sky-400/60 rounded-xl backdrop-blur-sm transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4 text-sky-300" />
                  <span>Explore Virtual Labs</span>
                </button>
              </div>

              <p className="text-xs text-slate-400 mt-6">
                Learn Anywhere. Experiment Everywhere. · Works offline with local browser storage
              </p>
            </div>

            {/* Animated Hero Stage with Glassmorphism Preview Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-full min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-white/15 bg-[#0b1426] shadow-2xl shadow-blue-950/60">
                <ImageWithFallback
                  src="/src/assets/images/hero_edunova_workspace_1797144074570.jpg"
                  alt="Student exploring physics equations and digital charts on a home study desk"
                  fallbackTitle="EDUNOVA AI Home Learning Workspace"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#060b18]/90 via-[#060b18]/25 to-transparent"
                />

                {/* Floating Glassmorphism Card 1 */}
                <div className="animate-float-slow hidden sm:block absolute top-5 right-5 max-w-[230px] rounded-xl bg-[#0b1426]/85 backdrop-blur-md border border-sky-400/25 p-3.5 text-white shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-300 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Nova AI Tutor</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-snug">
                    Step-by-step solutions for Inter 1st &amp; 2nd Year Maths, Physics, Chemistry &amp; English.
                  </p>
                </div>

                {/* Floating Glassmorphism Card 2 */}
                <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:min-w-[340px] sm:max-w-[400px] rounded-xl bg-[#0b1426]/90 backdrop-blur-md border border-sky-400/25 p-4 text-white shadow-xl">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <span className="text-xs font-medium text-sky-300 whitespace-nowrap">7 Subject Virtual Labs · Live</span>
                    <span className="text-xs font-mono tabular-nums text-emerald-300 whitespace-nowrap">V = 12V · I = 120mA</span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    Quadratics, Ohm’s Law, Titration Curve &amp; Binary Search
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column capability strip */}
          <div className="border-t border-white/10 bg-[#081022]">
            <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs font-mono text-sky-400 mb-1">01 · TSBIE SYLLABUS</p>
                <p className="text-base font-semibold text-white">Inter 1st &amp; 2nd Year</p>
                <p className="text-sm text-slate-400 mt-1">Maths 1A/1B/2A/2B, Physics, Chemistry, Biology &amp; English</p>
              </div>
              <div>
                <p className="text-xs font-mono text-sky-400 mb-1">02 · VIRTUAL LABS</p>
                <p className="text-base font-semibold text-white">7 Interactive Lab Benches</p>
                <p className="text-sm text-slate-400 mt-1">Hands-on simulations across every subject with live graphs</p>
              </div>
              <div>
                <p className="text-xs font-mono text-sky-400 mb-1">03 · EXAM READINESS</p>
                <p className="text-base font-semibold text-white">Timed Quizzes &amp; Notes</p>
                <p className="text-sm text-slate-400 mt-1">Instant grading, explanations &amp; local PDF reader</p>
              </div>
              <div>
                <p className="text-xs font-mono text-sky-400 mb-1">04 · FREE &amp; OFFLINE READY</p>
                <p className="text-base font-semibold text-white">No Paid API Required</p>
                <p className="text-sm text-slate-400 mt-1">Works locally in your browser with optional Gemini AI</p>
              </div>
            </div>
          </div>
        </section>

        {/* Virtual Labs Showcase */}
        <section id="virtual-labs" className="bg-white text-slate-900">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-2">Digital Subject &amp; Science Laboratories</p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-950 headline-balance">
                  Experiment safely from home across all subjects
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md">
                Every virtual lab gives you clear instructions, interactive apparatus controls, real-time plots, and
                guided observations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-blue-400 transition-all hover:-translate-y-0.5">
                <div className="aspect-[4/3] bg-[#0b1426] overflow-hidden">
                  <ImageWithFallback
                    src="/src/assets/images/lab_physics_optics_1797144073437.jpg"
                    alt="Physics optical prism, brass pendulum, and analog voltmeter bench"
                    fallbackTitle="Physics & Mathematics Virtual Labs"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Physics &amp; Maths · Live Graphs</p>
                    <h3 className="text-lg font-semibold text-slate-950 mb-2">
                      I–V Curves, Energy Pendulum &amp; Quadratics
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Control voltage, resistance, pendulum length, parabola roots, and matrix transforms live.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('labs', 'physics')}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <span>Launch Physics Lab</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-blue-400 transition-all hover:-translate-y-0.5">
                <div className="aspect-[4/3] bg-[#0b1426] overflow-hidden">
                  <ImageWithFallback
                    src="/src/assets/images/lab_chemistry_beakers_1797144072831.jpg"
                    alt="Borosilicate flasks and graduated cylinders showing pH indicator colors"
                    fallbackTitle="Chemistry Virtual Lab"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Chemistry Lab · Titration Curve &amp; pH</p>
                    <h3 className="text-lg font-semibold text-slate-950 mb-2">
                      Acid–Base Titration, pH Meter &amp; Reactions
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Mix HCl and NaOH drop by drop, track the S-curve, and inspect indicator shifts immediately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('labs', 'chemistry')}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <span>Launch Chemistry Lab</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-blue-400 transition-all hover:-translate-y-0.5">
                <div className="aspect-[4/3] bg-[#0b1426] overflow-hidden">
                  <ImageWithFallback
                    src="/src/assets/images/lab_biology_microscope_1797144074905.jpg"
                    alt="Optical laboratory microscope illuminating a biological tissue slide"
                    fallbackTitle="Biology, CS & English Studios"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Biology, Coding &amp; English Studio</p>
                    <h3 className="text-lg font-semibold text-slate-950 mb-2">
                      Optical Microscope, Binary Search &amp; Précis Lab
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Focus slides up to 1000×, step through O(log n) algorithms, or practice active voice &amp; précis writing.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('labs', 'biology')}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <span>Launch Biology Lab</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Simple 3-Step Student Workflow */}
        <section className="bg-[#f8fafc] text-slate-900 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-10 headline-balance">
              Simple enough for every student on day one
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <GraduationCap className="w-5 h-5 text-blue-600 mb-3" />
                <h3 className="text-base font-semibold text-slate-950 mb-1.5">01. Pick Your Inter Subject</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Read concise Inter 1st &amp; 2nd Year topic summaries, formulas, and practice questions—or add your own custom subjects.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <Cpu className="w-5 h-5 text-sky-600 mb-3" />
                <h3 className="text-base font-semibold text-slate-950 mb-1.5">02. Experiment &amp; Ask Nova</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Run interactive virtual practicals in Maths, Physics, Chemistry, Biology, CS, Electronics &amp; English, and ask Nova AI Tutor anytime.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <ClipboardCheck className="w-5 h-5 text-emerald-600 mb-3" />
                <h3 className="text-base font-semibold text-slate-950 mb-1.5">03. Quiz &amp; Track Progress</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Take timed subject quizzes, upload PDF study sheets into Smart Notes, and watch your study streak grow.
                </p>
              </div>
            </div>

            <div className="mt-10 rounded-2xl bg-gradient-to-r from-[#070d1f] via-[#0f1f42] to-[#1e3a8a] text-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-1">100% Free-Tier Friendly · No Subscriptions</h3>
                <p className="text-sm text-sky-100/85 max-w-2xl">
                  All notes, subjects, quizzes, planner tasks, and virtual labs run locally in your browser. If a server Gemini key is not connected, Nova AI Tutor transparently runs in Offline Demo Mode.
                </p>
                <div className="mt-3 flex flex-wrap gap-5 text-xs text-sky-100">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Saved locally in browser
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-sky-300" />
                    TSBIE Inter 1st &amp; 2nd Year ready
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Microscope className="w-4 h-4 text-amber-300" />
                    7 interactive labs included
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="px-6 py-3 text-sm font-semibold text-slate-950 bg-white hover:bg-sky-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Learning Now
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#060b18] text-slate-400">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
          <div>
            <span className="font-semibold text-white">EDUNOVA AI</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Learn Anywhere. Experiment Everywhere.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => onEnterWorkspace('dashboard')} className="hover:text-white cursor-pointer">
              My Learning
            </button>
            <button type="button" onClick={() => onEnterWorkspace('labs')} className="hover:text-white cursor-pointer">
              Virtual Labs
            </button>
            <button type="button" onClick={() => onEnterWorkspace('notes')} className="hover:text-white cursor-pointer">
              My Notes
            </button>
            <button type="button" onClick={() => onEnterWorkspace('tutor')} className="hover:text-white cursor-pointer">
              AI Tutor
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
