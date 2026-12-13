import type { ActivityLogEntry, QuizAttempt, QuizQuestion, StudyTask, SubjectItem } from '../types';

export function computeOhmsLaw(voltageVolts: number, resistanceOhms: number) {
  const safeV = Math.max(0, voltageVolts);
  const safeR = Math.max(1, resistanceOhms);
  const currentAmps = safeV / safeR;
  const currentMilliAmps = currentAmps * 1000;
  const powerWatts = safeV * currentAmps;
  return {
    voltage: Number(safeV.toFixed(2)),
    resistance: Number(safeR.toFixed(2)),
    currentAmps: Number(currentAmps.toFixed(4)),
    currentMilliAmps: Number(currentMilliAmps.toFixed(1)),
    powerWatts: Number(powerWatts.toFixed(3)),
  };
}

export function computePendulumMetrics(lengthMeters: number, gravityMs2: number, angleDeg: number) {
  const L = Math.max(0.1, lengthMeters);
  const g = Math.max(0.5, gravityMs2);
  const periodSeconds = 2 * Math.PI * Math.sqrt(L / g);
  const frequencyHz = 1 / periodSeconds;
  const maxVelocityMs = Math.sqrt(2 * g * L * (1 - Math.cos((angleDeg * Math.PI) / 180)));
  return {
    periodSeconds: Number(periodSeconds.toFixed(3)),
    frequencyHz: Number(frequencyHz.toFixed(3)),
    maxVelocityMs: Number(maxVelocityMs.toFixed(3)),
  };
}

export function computeSnellRefraction(incidentDeg: number, n1: number, n2: number) {
  const clampedIncident = Math.min(89, Math.max(0, incidentDeg));
  const sinTheta1 = Math.sin((clampedIncident * Math.PI) / 180);
  const ratio = (n1 / Math.max(1, n2)) * sinTheta1;
  if (Math.abs(ratio) > 1) {
    return {
      incidentDeg: clampedIncident,
      reflectedDeg: clampedIncident,
      refractedDeg: null,
      totalInternalReflection: true,
    };
  }
  const refractedRad = Math.asin(ratio);
  const refractedDeg = (refractedRad * 180) / Math.PI;
  return {
    incidentDeg: clampedIncident,
    reflectedDeg: clampedIncident,
    refractedDeg: Number(refractedDeg.toFixed(2)),
    totalInternalReflection: false,
  };
}

export function computeAcidBaseNeutralization(acidMl: number, acidMolarity: number, baseMl: number, baseMolarity: number) {
  const totalVolMl = Math.max(1, acidMl + baseMl);
  const molesH = (acidMl / 1000) * acidMolarity;
  const molesOH = (baseMl / 1000) * baseMolarity;
  const netMoles = molesH - molesOH;
  const totalVolL = totalVolMl / 1000;

  let pH = 7;
  if (Math.abs(netMoles) < 1e-9) {
    pH = 7;
  } else if (netMoles > 0) {
    const concH = netMoles / totalVolL;
    pH = Math.max(0, Math.min(14, -Math.log10(concH)));
  } else {
    const concOH = Math.abs(netMoles) / totalVolL;
    const pOH = Math.max(0, Math.min(14, -Math.log10(concOH)));
    pH = Math.max(0, Math.min(14, 14 - pOH));
  }

  const roundedPH = Number(pH.toFixed(2));
  const classification = roundedPH < 6.7 ? 'Acidic' : roundedPH > 7.3 ? 'Basic (Alkaline)' : 'Neutral';
  const indicatorHex = getPHIndicatorColor(roundedPH);

  return {
    pH: roundedPH,
    pOH: Number((14 - roundedPH).toFixed(2)),
    classification,
    indicatorHex,
    totalVolumeMl: totalVolMl,
  };
}

export function getPHIndicatorColor(pH: number): string {
  if (pH < 2.5) return '#dc2626';
  if (pH < 4.5) return '#ea580c';
  if (pH < 6.0) return '#ca8a04';
  if (pH <= 7.8) return '#16a34a';
  if (pH < 9.5) return '#0284c7';
  if (pH < 11.5) return '#4f46e5';
  return '#7e22ce';
}

export function computeResistorSeriesParallel(r1: number, r2: number, mode: 'series' | 'parallel', supplyVoltage: number) {
  const safeR1 = Math.max(1, r1);
  const safeR2 = Math.max(1, r2);
  const equivalentOhms =
    mode === 'series' ? safeR1 + safeR2 : (safeR1 * safeR2) / (safeR1 + safeR2);
  const totalCurrentMa = (Math.max(0, supplyVoltage) / equivalentOhms) * 1000;
  const totalPowerMw = Math.max(0, supplyVoltage) * (totalCurrentMa / 1000) * 1000;
  return {
    equivalentOhms: Number(equivalentOhms.toFixed(2)),
    totalCurrentMa: Number(totalCurrentMa.toFixed(2)),
    totalPowerMw: Number(totalPowerMw.toFixed(1)),
  };
}

export function computeLedCircuit(supplyVolts: number, forwardVolts: number, resistorOhms: number) {
  const safeR = Math.max(10, resistorOhms);
  const netVoltage = Math.max(0, supplyVolts - forwardVolts);
  const currentMa = (netVoltage / safeR) * 1000;
  let status: 'off' | 'optimal' | 'overcurrent' = 'optimal';
  if (supplyVolts < forwardVolts || currentMa < 1) {
    status = 'off';
  } else if (currentMa > 25) {
    status = 'overcurrent';
  }
  const recommendedMinOhms = Math.ceil(Math.max(0, supplyVolts - forwardVolts) / 0.02);
  return {
    currentMa: Number(currentMa.toFixed(2)),
    status,
    recommendedMinOhms,
    brightnessRatio: Math.min(1, Math.max(0, currentMa / 20)),
  };
}

export function scoreQuizAnswers(questions: QuizQuestion[], selectedAnswers: Record<string, number>) {
  const total = questions.length;
  let score = 0;
  const breakdown = questions.map((q) => {
    const selected = selectedAnswers[q.id];
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      selectedIndex: selected ?? -1,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  return { score, total, percentage, breakdown };
}

export function computeDashboardStats(
  subjects: SubjectItem[],
  tasks: StudyTask[],
  quizHistory: QuizAttempt[],
  activityLog: ActivityLogEntry[],
  referenceDateIso: string
) {
  let totalLessons = 0;
  let completedLessons = 0;

  for (const subject of subjects) {
    for (const chapter of subject.chapters) {
      for (const topic of chapter.topics) {
        totalLessons += 1;
        if (topic.completed) completedLessons += 1;
      }
    }
  }

  const pendingLessons = Math.max(0, totalLessons - completedLessons);
  const pendingTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  const averageQuizScore =
    quizHistory.length > 0
      ? Math.round(quizHistory.reduce((acc, item) => acc + item.percentage, 0) / quizHistory.length)
      : 0;

  const totalStudyMinutes = activityLog.reduce((acc, day) => acc + day.minutesStudied, 0);

  // Study streak: consecutive days ending on referenceDateIso (or yesterday) with minutesStudied > 0
  const byDate = new Map(activityLog.map((entry) => [entry.date, entry.minutesStudied]));
  let streak = 0;
  const cursor = new Date(`${referenceDateIso}T12:00:00Z`);

  for (let i = 0; i < 365; i += 1) {
    const iso = cursor.toISOString().slice(0, 10);
    const mins = byDate.get(iso) ?? 0;
    if (mins > 0) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      // Allow today to have 0 minutes yet if yesterday was active
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  return {
    totalSubjects: subjects.length,
    totalLessons,
    completedLessons,
    pendingLessons,
    pendingTasksCount,
    completedTasksCount,
    averageQuizScore,
    totalStudyMinutes,
    studyStreakDays: streak,
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
