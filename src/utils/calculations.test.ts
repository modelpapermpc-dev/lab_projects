import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOhmsLaw,
  computePendulumMetrics,
  computeSnellRefraction,
  computeAcidBaseNeutralization,
  computeResistorSeriesParallel,
  computeLedCircuit,
  scoreQuizAnswers,
  computeDashboardStats,
  getInitials,
} from './calculations';
import type { ActivityLogEntry, QuizAttempt, QuizQuestion, StudyTask, SubjectItem } from '../types';

test('Ohm law computes current and power accurately', () => {
  const res = computeOhmsLaw(12, 100);
  assert.equal(res.currentAmps, 0.12);
  assert.equal(res.currentMilliAmps, 120);
  assert.equal(res.powerWatts, 1.44);
});

test('Pendulum metrics compute period and frequency', () => {
  const res = computePendulumMetrics(1.0, 9.81, 15);
  assert.ok(res.periodSeconds > 1.99 && res.periodSeconds < 2.02);
  assert.ok(res.frequencyHz > 0.49 && res.frequencyHz < 0.51);
  assert.ok(res.maxVelocityMs > 0);
});

test('Snell law handles normal refraction and total internal reflection', () => {
  const airToGlass = computeSnellRefraction(30, 1.0, 1.5);
  assert.equal(airToGlass.totalInternalReflection, false);
  assert.ok(airToGlass.refractedDeg !== null && Math.abs(airToGlass.refractedDeg - 19.47) < 0.1);

  const glassToAirTir = computeSnellRefraction(60, 1.5, 1.0);
  assert.equal(glassToAirTir.totalInternalReflection, true);
  assert.equal(glassToAirTir.refractedDeg, null);
});

test('Acid-base neutralization computes acidic, neutral, and basic pH', () => {
  const neutral = computeAcidBaseNeutralization(50, 0.1, 50, 0.1);
  assert.equal(neutral.pH, 7);
  assert.equal(neutral.classification, 'Neutral');

  const acidic = computeAcidBaseNeutralization(60, 0.1, 20, 0.1);
  assert.ok(acidic.pH < 3);
  assert.equal(acidic.classification, 'Acidic');

  const basic = computeAcidBaseNeutralization(20, 0.1, 60, 0.1);
  assert.ok(basic.pH > 11);
  assert.equal(basic.classification, 'Basic (Alkaline)');
});

test('Electronics series, parallel, and LED calculations work accurately', () => {
  const series = computeResistorSeriesParallel(100, 200, 'series', 9);
  assert.equal(series.equivalentOhms, 300);
  assert.equal(series.totalCurrentMa, 30);

  const parallel = computeResistorSeriesParallel(100, 100, 'parallel', 5);
  assert.equal(parallel.equivalentOhms, 50);
  assert.equal(parallel.totalCurrentMa, 100);

  const ledSafe = computeLedCircuit(5, 2.0, 220);
  assert.equal(ledSafe.status, 'optimal');
  assert.ok(ledSafe.currentMa > 13 && ledSafe.currentMa < 14);

  const ledDanger = computeLedCircuit(9, 2.0, 50);
  assert.equal(ledDanger.status, 'overcurrent');
});

test('Quiz scoring calculates score and percentage properly', () => {
  const sampleQs: QuizQuestion[] = [
    {
      id: 'q1',
      subject: 'Physics',
      difficulty: 'beginner',
      question: 'Unit of resistance?',
      options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
      correctIndex: 1,
      explanation: 'Resistance is measured in Ohms.',
    },
    {
      id: 'q2',
      subject: 'Physics',
      difficulty: 'beginner',
      question: 'Unit of current?',
      options: ['Ampere', 'Joule', 'Newton', 'Tesla'],
      correctIndex: 0,
      explanation: 'Current is measured in Amperes.',
    },
  ];

  const result = scoreQuizAnswers(sampleQs, { q1: 1, q2: 2 });
  assert.equal(result.score, 1);
  assert.equal(result.total, 2);
  assert.equal(result.percentage, 50);
});

test('Dashboard stats compute lessons, tasks, average quiz score, and streak', () => {
  const subjects: SubjectItem[] = [
    {
      id: 's1',
      name: 'Physics',
      code: 'PHY',
      description: 'Mechanics',
      accentHex: '#2563eb',
      revisionChecklist: [],
      chapters: [
        {
          id: 'c1',
          title: 'Kinematics',
          topics: [
            {
              id: 't1',
              title: 'Velocity',
              durationMinutes: 15,
              objectives: [],
              summary: '',
              keyFormulas: [],
              practicePrompt: '',
              practiceAnswer: '',
              completed: true,
            },
            {
              id: 't2',
              title: 'Acceleration',
              durationMinutes: 20,
              objectives: [],
              summary: '',
              keyFormulas: [],
              practicePrompt: '',
              practiceAnswer: '',
              completed: false,
            },
          ],
        },
      ],
    },
  ];
  const tasks: StudyTask[] = [
    {
      id: 'k1',
      title: 'Review kinematics',
      subject: 'Physics',
      dueDate: '2026-12-12',
      dueTime: '18:00',
      estimatedMinutes: 30,
      priority: 'high',
      completed: false,
      reminderEnabled: true,
    },
  ];
  const quizzes: QuizAttempt[] = [
    {
      id: 'a1',
      subject: 'Physics',
      difficulty: 'beginner',
      score: 4,
      total: 5,
      percentage: 80,
      durationSeconds: 90,
      completedAt: '2026-12-12T10:00:00Z',
    },
  ];
  const activity: ActivityLogEntry[] = [
    { date: '2026-12-10', minutesStudied: 40, lessonsCompleted: 1, labsRun: 1, quizzesTaken: 0 },
    { date: '2026-12-11', minutesStudied: 35, lessonsCompleted: 1, labsRun: 0, quizzesTaken: 1 },
    { date: '2026-12-12', minutesStudied: 25, lessonsCompleted: 0, labsRun: 1, quizzesTaken: 0 },
  ];

  const stats = computeDashboardStats(subjects, tasks, quizzes, activity, '2026-12-12');
  assert.equal(stats.totalSubjects, 1);
  assert.equal(stats.completedLessons, 1);
  assert.equal(stats.pendingLessons, 1);
  assert.equal(stats.pendingTasksCount, 1);
  assert.equal(stats.averageQuizScore, 80);
  assert.equal(stats.totalStudyMinutes, 100);
  assert.equal(stats.studyStreakDays, 3);
  assert.equal(getInitials('Aarav Mehta'), 'AM');
});

import {
  analyzeEnglishComposition,
  computeBinarySearchTrace,
  computeMatrix2x2,
  computeQuadraticAndTangent,
  countPracticedLabDomains,
  formatLocalDateIso,
  runSafePythonSubset,
} from './calculations';

test('countPracticedLabDomains counts up to all 7 subject & electronics lab domains', () => {
  assert.equal(countPracticedLabDomains(['physics-ohms-law', 'physics-pendulum', 'chemistry-ph-scale']), 2);
  assert.equal(
    countPracticedLabDomains([
      'math-quadratic',
      'physics-ohms-law',
      'chemistry-titration',
      'biology-microscope',
      'cs-python',
      'electronics-led',
      'english-precis',
      'electronics-resistor',
    ]),
    7
  );
});

test('Quadratic and tangent calculations solve roots, discriminant, and derivative slope', () => {
  const res = computeQuadraticAndTangent(1, -5, 6, 3);
  assert.equal(res.delta, 1);
  assert.deepEqual(res.roots, [2, 3]);
  assert.equal(res.vertexX, 2.5);
  assert.equal(res.yAtTangent, 0);
  assert.equal(res.slopeAtTangent, 1);
});

test('Matrix 2x2 computes determinant and inverse cleanly', () => {
  const inv = computeMatrix2x2(2, 1, 1, 1);
  assert.equal(inv.det, 1);
  assert.equal(inv.invertible, true);
  assert.deepEqual(inv.inverse, { a: 1, b: -1, c: -1, d: 2 });

  const singular = computeMatrix2x2(2, 4, 1, 2);
  assert.equal(singular.det, 0);
  assert.equal(singular.invertible, false);
  assert.equal(singular.inverse, null);
});

test('Binary search trace finds target faster than linear scan', () => {
  const arr = [4, 11, 18, 25, 34, 42, 57, 68, 79, 91];
  const trace = computeBinarySearchTrace(arr, 79);
  assert.equal(trace.foundIndex, 8);
  assert.ok(trace.binarySteps < trace.linearSteps);
});

test('English composition analyzer checks 1/3 precis compression and passive voice', () => {
  const src = 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen.';
  const out = analyzeEnglishComposition(src, 'The summary was written by students concisely.');
  assert.equal(out.sourceWords, 15);
  assert.equal(out.targetMaxWords, 5);
  assert.equal(out.withinOneThird, false);
  assert.equal(out.passiveMatches.length, 1);
});

test('runSafePythonSubset handles multi-arg print, range(start, stop), augmented assignment, and if/else', () => {
  const code = `total = 0\nfor i in range(1, 5):\n  total += i\nprint("Sum =", total)\nif total == 10:\n  print("Exact")`;
  const out = runSafePythonSubset(code);
  assert.deepEqual(out, ['Sum = 10', 'Exact']);
});

test('formatLocalDateIso outputs YYYY-MM-DD for given local Date', () => {
  const d = new Date(2026, 11, 12, 22, 53, 0);
  assert.equal(formatLocalDateIso(d), '2026-12-12');
});

test('Fresh user starts with 0 streak, 0 completed lessons, 0% quiz average, and streak builds cleanly', () => {
  const emptyStats = computeDashboardStats([], [], [], [], '2026-12-12');
  assert.equal(emptyStats.studyStreakDays, 0);
  assert.equal(emptyStats.completedLessons, 0);
  assert.equal(emptyStats.averageQuizScore, 0);
  assert.equal(emptyStats.totalStudyMinutes, 0);

  const todayOnly = computeDashboardStats(
    [],
    [],
    [],
    [{ date: '2026-12-12', minutesStudied: 15, lessonsCompleted: 1, labsRun: 0, quizzesTaken: 0 }],
    '2026-12-12'
  );
  assert.equal(todayOnly.studyStreakDays, 1);

  const brokenStreak = computeDashboardStats(
    [],
    [],
    [],
    [{ date: '2026-12-10', minutesStudied: 30, lessonsCompleted: 1, labsRun: 0, quizzesTaken: 0 }],
    '2026-12-12'
  );
  assert.equal(brokenStreak.studyStreakDays, 0);
});
