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

export function formatLocalDateIso(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function countPracticedLabDomains(completedLabIds: string[]): number {
  const domains = new Set<string>();
  for (const id of completedLabIds) {
    const prefix = id.split('-')[0];
    if (prefix) domains.add(prefix);
  }
  return Math.min(7, domains.size);
}

function splitTopLevelArgs(input: string): string[] {
  const args: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let depth = 0;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quote) {
      current += ch;
      if (ch === quote && input[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '(' || ch === '[' || ch === '{') {
      depth += 1;
      current += ch;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (ch === ',' && depth === 0) {
      if (current.trim()) args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

function buildPythonRange(args: number[]): number[] {
  if (args.length === 1) {
    const stop = Math.min(50, Math.max(0, Math.trunc(args[0])));
    return Array.from({ length: stop }, (_, i) => i);
  }
  if (args.length >= 2) {
    const start = Math.trunc(args[0]);
    const stop = Math.trunc(args[1]);
    const step = args.length >= 3 ? Math.trunc(args[2]) : 1;
    if (step === 0) return [];
    const res: number[] = [];
    if (step > 0) {
      for (let v = start; v < stop && res.length < 50; v += step) res.push(v);
    } else {
      for (let v = start; v > stop && res.length < 50; v += step) res.push(v);
    }
    return res;
  }
  return [];
}

function formatPyValue(val: unknown): string {
  if (Array.isArray(val)) return `[${val.map(formatPyValue).join(', ')}]`;
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  return String(val);
}

export function runSafePythonSubset(source: string): string[] {
  const output: string[] = [];
  const env: Record<string, unknown> = {};
  const lines = source.split('\n');

  const evalExpr = (expr: string, localScope: Record<string, unknown>): unknown => {
    const trimmed = expr.trim();
    if (/^("([^"\\]|\\.)*"|'([^'\\]|\\.)*')$/.test(trimmed)) return trimmed.slice(1, -1);
    if ((trimmed.startsWith('f"') && trimmed.endsWith('"')) || (trimmed.startsWith("f'") && trimmed.endsWith("'"))) {
      const inner = trimmed.slice(2, -1);
      return inner.replace(/\{([^}]+)\}/g, (_, k) => formatPyValue(evalExpr(k, localScope)));
    }
    const listComp = trimmed.match(/^\[(.+?)\s+for\s+(\w+)\s+in\s+range\(([^)]+)\)(?:\s+if\s+(.+))?\]$/);
    if (listComp) {
      const [, bodyExpr, varName, rangeArg, condExpr] = listComp;
      const rangeParts = splitTopLevelArgs(rangeArg).map((p) => Number(evalExpr(p, localScope)));
      const seq = buildPythonRange(rangeParts);
      const arr: unknown[] = [];
      for (const i of seq) {
        const nextScope = { ...localScope, [varName]: i };
        if (!condExpr || Boolean(evalExpr(condExpr, nextScope))) {
          arr.push(evalExpr(bodyExpr, nextScope));
        }
      }
      return arr;
    }

    const keys = Object.keys(localScope).filter((k) => /^[A-Za-z_]\w*$/.test(k));
    const values = keys.map((k) => localScope[k]);
    const jsExpr = trimmed
      .replace(/\band\b/g, '&&')
      .replace(/\bor\b/g, '||')
      .replace(/\bnot\b/g, '!')
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false');

    const fn = new Function(
      ...keys,
      'len',
      'sum',
      'range',
      'round',
      'abs',
      'min',
      'max',
      'int',
      'float',
      'str',
      `"use strict"; return (${jsExpr});`
    );
    return fn(
      ...values,
      (x: unknown[] | string) => (Array.isArray(x) || typeof x === 'string' ? x.length : 0),
      (x: number[]) => (Array.isArray(x) ? x.reduce((a, b) => a + b, 0) : 0),
      (...rArgs: number[]) => buildPythonRange(rArgs),
      (n: number, digits = 0) => Number(n.toFixed(digits)),
      Math.abs,
      Math.min,
      Math.max,
      (v: unknown) => Math.trunc(Number(v)),
      (v: unknown) => Number(v),
      (v: unknown) => formatPyValue(v)
    );
  };

  const execStatement = (stmt: string, lineNo: number): void => {
    if (stmt.startsWith('print(') && stmt.endsWith(')')) {
      const inner = stmt.slice(6, -1).trim();
      if (!inner) {
        output.push('');
        return;
      }
      const parts = splitTopLevelArgs(inner);
      const rendered = parts.map((part) => formatPyValue(evalExpr(part, env)));
      output.push(rendered.join(' '));
      return;
    }

    const augMatch = stmt.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/);
    if (augMatch) {
      const [, name, op, rhs] = augMatch;
      const cur = Number(env[name] ?? 0);
      const val = Number(evalExpr(rhs, env));
      if (op === '+=') env[name] = cur + val;
      if (op === '-=') env[name] = cur - val;
      if (op === '*=') env[name] = cur * val;
      if (op === '/=') env[name] = val !== 0 ? cur / val : NaN;
      return;
    }

    const assignMatch = stmt.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch) {
      const [, name, rhs] = assignMatch;
      env[name] = evalExpr(rhs, env);
      return;
    }

    output.push(`Line ${lineNo}: Unsupported statement "${stmt}"`);
  };

  try {
    let idx = 0;
    while (idx < lines.length) {
      const raw = lines[idx];
      const line = raw.trim();
      if (!line || line.startsWith('#')) {
        idx += 1;
        continue;
      }

      if (line.startsWith('for ')) {
        const match = line.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\(([^)]+)\):$/);
        if (!match) {
          output.push(`Syntax hint on line ${idx + 1}: use "for i in range(n):"`);
          idx += 1;
          continue;
        }
        const [, loopVar, rangeExpr] = match;
        const block: Array<{ text: string; lineNo: number }> = [];
        idx += 1;
        while (idx < lines.length && (/^\s+/.test(lines[idx]) || !lines[idx].trim())) {
          if (lines[idx].trim() && !lines[idx].trim().startsWith('#')) {
            block.push({ text: lines[idx].trim(), lineNo: idx + 1 });
          }
          idx += 1;
        }
        const rangeArgs = splitTopLevelArgs(rangeExpr).map((p) => Number(evalExpr(p, env)));
        const seq = buildPythonRange(rangeArgs);
        for (const k of seq) {
          env[loopVar] = k;
          for (const item of block) {
            execStatement(item.text, item.lineNo);
          }
        }
        continue;
      }

      if (line.startsWith('if ') && line.endsWith(':')) {
        const condExpr = line.slice(3, -1).trim();
        const ifBlock: Array<{ text: string; lineNo: number }> = [];
        const elseBlock: Array<{ text: string; lineNo: number }> = [];
        idx += 1;
        while (idx < lines.length && (/^\s+/.test(lines[idx]) || !lines[idx].trim())) {
          if (lines[idx].trim() && !lines[idx].trim().startsWith('#')) {
            ifBlock.push({ text: lines[idx].trim(), lineNo: idx + 1 });
          }
          idx += 1;
        }
        if (idx < lines.length && lines[idx].trim() === 'else:') {
          idx += 1;
          while (idx < lines.length && (/^\s+/.test(lines[idx]) || !lines[idx].trim())) {
            if (lines[idx].trim() && !lines[idx].trim().startsWith('#')) {
              elseBlock.push({ text: lines[idx].trim(), lineNo: idx + 1 });
            }
            idx += 1;
          }
        }
        const branch = Boolean(evalExpr(condExpr, env)) ? ifBlock : elseBlock;
        for (const item of branch) execStatement(item.text, item.lineNo);
        continue;
      }

      execStatement(line, idx + 1);
      idx += 1;
    }
  } catch (err) {
    output.push(`Error: ${err instanceof Error ? err.message : 'Check Python syntax'}`);
  }

  return output.length > 0 ? output : ['Program finished with no output. Add print(...) to inspect values.'];
}

export function computeQuadraticAndTangent(a: number, b: number, c: number, tangentX: number) {
  const safeA = Math.abs(a) < 0.05 ? (a >= 0 ? 0.1 : -0.1) : a;
  const delta = Number((b * b - 4 * safeA * c).toFixed(3));
  let nature = 'Complex conjugate roots';
  const roots: number[] = [];

  if (Math.abs(delta) < 1e-6) {
    nature = 'One repeated real root';
    roots.push(Number((-b / (2 * safeA)).toFixed(3)));
  } else if (delta > 0) {
    nature = 'Two distinct real roots';
    const sqrtD = Math.sqrt(delta);
    const r1 = (-b - sqrtD) / (2 * safeA);
    const r2 = (-b + sqrtD) / (2 * safeA);
    roots.push(Number(Math.min(r1, r2).toFixed(3)), Number(Math.max(r1, r2).toFixed(3)));
  }

  const vertexX = Number((-b / (2 * safeA)).toFixed(3));
  const vertexY = Number((safeA * vertexX * vertexX + b * vertexX + c).toFixed(3));
  const yAtTangent = Number((safeA * tangentX * tangentX + b * tangentX + c).toFixed(3));
  const slopeAtTangent = Number((2 * safeA * tangentX + b).toFixed(3));

  return {
    a: Number(safeA.toFixed(2)),
    b: Number(b.toFixed(2)),
    c: Number(c.toFixed(2)),
    delta,
    nature,
    roots,
    vertexX,
    vertexY,
    yAtTangent,
    slopeAtTangent,
  };
}

export function computeMatrix2x2(a: number, b: number, c: number, d: number) {
  const det = Number((a * d - b * c).toFixed(3));
  const invertible = Math.abs(det) >= 1e-4;
  const inverse = invertible
    ? {
        a: Number((d / det).toFixed(2)),
        b: Number((-b / det).toFixed(2)),
        c: Number((-c / det).toFixed(2)),
        d: Number((a / det).toFixed(2)),
      }
    : null;

  return {
    det,
    invertible,
    areaScale: Number(Math.abs(det).toFixed(2)),
    inverse,
    transformedUnitSquare: [
      { x: 0, y: 0 },
      { x: a, y: c },
      { x: a + b, y: c + d },
      { x: b, y: d },
    ],
  };
}

export interface BinarySearchStep {
  step: number;
  low: number;
  mid: number;
  high: number;
  midVal: number;
  status: 'found' | 'go-right' | 'go-left';
}

export function computeBinarySearchTrace(sortedArr: number[], target: number) {
  const steps: BinarySearchStep[] = [];
  let low = 0;
  let high = sortedArr.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = sortedArr[mid];
    if (midVal === target) {
      steps.push({ step: steps.length + 1, low, mid, high, midVal, status: 'found' });
      foundIndex = mid;
      break;
    }
    if (midVal < target) {
      steps.push({ step: steps.length + 1, low, mid, high, midVal, status: 'go-right' });
      low = mid + 1;
    } else {
      steps.push({ step: steps.length + 1, low, mid, high, midVal, status: 'go-left' });
      high = mid - 1;
    }
  }

  const linearSteps = foundIndex >= 0 ? foundIndex + 1 : sortedArr.length;
  return { steps, foundIndex, binarySteps: steps.length, linearSteps };
}

export function analyzeEnglishComposition(sourceText: string, precisText: string) {
  const countWords = (txt: string) =>
    txt
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

  const sourceWords = countWords(sourceText);
  const precisWords = countWords(precisText);
  const targetMaxWords = Math.max(1, Math.round(sourceWords / 3));
  const ratioPct = sourceWords > 0 ? Math.round((precisWords / sourceWords) * 100) : 0;

  const passiveMatches =
    precisText.match(/\b(?:is|are|was|were|be|been|being)\s+[a-z]+(?:ed|en)\b(?:\s+by\b)?/gi) ?? [];
  const sentenceCount = precisText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  return {
    sourceWords,
    precisWords,
    targetMaxWords,
    ratioPct,
    withinOneThird: precisWords > 0 && precisWords <= targetMaxWords,
    passiveMatches,
    sentenceCount,
  };
}
