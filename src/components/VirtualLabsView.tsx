import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookText,
  Calculator,
  CheckCircle2,
  Code2,
  Cpu,
  FlaskConical,
  Microscope,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Zap,
} from 'lucide-react';
import {
  computeAcidBaseNeutralization,
  computeBinarySearchTrace,
  computeLedCircuit,
  computeOhmsLaw,
  computePendulumMetrics,
  computeResistorSeriesParallel,
  computeSnellRefraction,
  countPracticedLabDomains,
  getPHIndicatorColor,
  runSafePythonSubset,
} from '../utils/calculations';
import { loadLabPreferences, saveLabPreferences } from '../utils/storage';
import { EnglishLab } from './labs/EnglishLab';
import { MathLab } from './labs/MathLab';

export type LabDomain = 'math' | 'physics' | 'chemistry' | 'biology' | 'cs' | 'electronics' | 'english';

interface VirtualLabsViewProps {
  initialDomain?: LabDomain;
  completedLabIds: string[];
  onDomainChange?: (domain: LabDomain) => void;
  onRecordLabRun: (labId: string, label: string) => void;
}

const LAB_DOMAINS: Array<{ id: LabDomain; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'math', label: 'Mathematics Lab', icon: Calculator },
  { id: 'physics', label: 'Physics Lab', icon: Zap },
  { id: 'chemistry', label: 'Chemistry Lab', icon: FlaskConical },
  { id: 'biology', label: 'Biology Lab', icon: Microscope },
  { id: 'cs', label: 'Computer Science', icon: Code2 },
  { id: 'electronics', label: 'Electronics Lab', icon: Cpu },
  { id: 'english', label: 'English Studio', icon: BookText },
];

const BINARY_SEARCH_ARRAY = [4, 9, 14, 21, 27, 34, 42, 55, 63, 78, 89];

const BAND_COLORS = [
  { name: 'Black', digit: 0, mult: 1, hex: '#1e293b' },
  { name: 'Brown', digit: 1, mult: 10, hex: '#78350f' },
  { name: 'Red', digit: 2, mult: 100, hex: '#dc2626' },
  { name: 'Orange', digit: 3, mult: 1000, hex: '#ea580c' },
  { name: 'Yellow', digit: 4, mult: 10000, hex: '#eab308' },
  { name: 'Green', digit: 5, mult: 100000, hex: '#16a34a' },
  { name: 'Blue', digit: 6, mult: 1000000, hex: '#2563eb' },
  { name: 'Violet', digit: 7, mult: 10000000, hex: '#7c3aed' },
];

const TOLERANCE_HEX: Record<string, string> = {
  '±5% (Gold)': '#ca8a04',
  '±10% (Silver)': '#94a3b8',
  '±1% (Brown)': '#78350f',
};

export function VirtualLabsView({
  initialDomain = 'physics',
  completedLabIds,
  onDomainChange,
  onRecordLabRun,
}: VirtualLabsViewProps) {
  const [savedPrefs] = useState(() => loadLabPreferences());
  const [domain, setDomain] = useState<LabDomain>(initialDomain);

  useEffect(() => {
    setDomain(initialDomain);
  }, [initialDomain]);

  // Physics sub-experiments
  const [physicsExp, setPhysicsExp] = useState<'ohms' | 'pendulum' | 'optics'>(() => savedPrefs.physicsExp ?? 'ohms');
  const [ohmsRunning, setOhmsRunning] = useState(true);
  const [voltage, setVoltage] = useState(() => savedPrefs.voltage ?? 12);
  const [resistance, setResistance] = useState(() => savedPrefs.resistance ?? 100);

  const [pendulumRunning, setPendulumRunning] = useState(true);
  const [pendulumLength, setPendulumLength] = useState(() => savedPrefs.pendulumLength ?? 1.0);
  const [pendulumGravity, setPendulumGravity] = useState(() => savedPrefs.pendulumGravity ?? 9.81);
  const [pendulumAngle, setPendulumAngle] = useState(() => savedPrefs.pendulumAngle ?? 12);
  const [pendulumSwingDeg, setPendulumSwingDeg] = useState(0);
  const animRef = useRef<number | null>(null);

  const [incidentAngle, setIncidentAngle] = useState(() => savedPrefs.incidentAngle ?? 35);
  const [mediumN1, setMediumN1] = useState(() => savedPrefs.mediumN1 ?? 1.0);
  const [mediumN2, setMediumN2] = useState(() => savedPrefs.mediumN2 ?? 1.5);

  // Chemistry sub-experiments
  const [chemExp, setChemExp] = useState<'titration' | 'ph' | 'reactions'>(() => savedPrefs.chemExp ?? 'titration');
  const [acidMl, setAcidMl] = useState(() => savedPrefs.acidMl ?? 50);
  const [baseMl, setBaseMl] = useState(() => savedPrefs.baseMl ?? 40);
  const [acidMolarity, setAcidMolarity] = useState(() => savedPrefs.acidMolarity ?? 0.1);
  const [baseMolarity, setBaseMolarity] = useState(() => savedPrefs.baseMolarity ?? 0.1);
  const [titrationActive, setTitrationActive] = useState(true);
  const [selectedPHValue, setSelectedPHValue] = useState(() => savedPrefs.selectedPHValue ?? 7.0);
  const [selectedReaction, setSelectedReaction] = useState<'neutralization' | 'effervescence' | 'precipitation'>(
    () => savedPrefs.selectedReaction ?? 'neutralization'
  );
  const [reactionStarted, setReactionStarted] = useState(false);

  // Biology sub-experiments
  const [bioExp, setBioExp] = useState<'microscope' | 'cell' | 'anatomy'>(() => savedPrefs.bioExp ?? 'microscope');
  const [specimen, setSpecimen] = useState<'onion' | 'cheek' | 'stomata' | 'blood'>(() => savedPrefs.specimen ?? 'onion');
  const [objectivePower, setObjectivePower] = useState<4 | 10 | 40 | 100>(() => savedPrefs.objectivePower ?? 40);
  const [fineFocus, setFineFocus] = useState(() => savedPrefs.fineFocus ?? 82);
  const [lightIntensity, setLightIntensity] = useState(() => savedPrefs.lightIntensity ?? 85);
  const [selectedOrganelle, setSelectedOrganelle] = useState<
    'nucleus' | 'mitochondria' | 'chloroplast' | 'vacuole' | 'membrane'
  >(() => savedPrefs.selectedOrganelle ?? 'nucleus');
  const [selectedOrgan, setSelectedOrgan] = useState<'heart' | 'lungs' | 'brain' | 'stomach'>(
    () => savedPrefs.selectedOrgan ?? 'heart'
  );
  const [heartRateBpm, setHeartRateBpm] = useState(() => savedPrefs.heartRateBpm ?? 72);

  // Mathematics sub-experiments
  const [mathExp, setMathExp] = useState<'quadratic' | 'matrix'>(() => savedPrefs.mathExp ?? 'quadratic');
  const [quadA, setQuadA] = useState(() => savedPrefs.quadA ?? 1);
  const [quadB, setQuadB] = useState(() => savedPrefs.quadB ?? -2);
  const [quadC, setQuadC] = useState(() => savedPrefs.quadC ?? -3);
  const [tangentX, setTangentX] = useState(() => savedPrefs.tangentX ?? 1.5);
  const [matA, setMatA] = useState(() => savedPrefs.matA ?? 2);
  const [matB, setMatB] = useState(() => savedPrefs.matB ?? 0.5);
  const [matC, setMatC] = useState(() => savedPrefs.matC ?? 0.5);
  const [matD, setMatD] = useState(() => savedPrefs.matD ?? 1.5);

  // Computer Science sub-experiments
  const [csExp, setCsExp] = useState<'html' | 'python' | 'algorithm'>(() => savedPrefs.csExp ?? 'html');
  const defaultHtml = `<style>\n  body { font-family: sans-serif; padding: 20px; background: #f8fafc; }\n  .card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; }\n  h2 { color: #0f172a; margin-top: 0; }\n  button { background: #2563eb; color: white; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; }\n</style>\n<div class="card">\n  <h2>TSBIE CS HTML Lab</h2>\n  <p>Edit this code and click Run Preview to test changes live.</p>\n  <button onclick="document.getElementById('msg').textContent = 'Interactive JS works!'">Test Button</button>\n  <p id="msg" style="color:#0284c7;font-weight:600;"></p>\n</div>`;
  const [htmlCode, setHtmlCode] = useState(() => savedPrefs.htmlCode ?? defaultHtml);
  const [renderedHtml, setRenderedHtml] = useState(() => savedPrefs.htmlCode ?? defaultHtml);

  const defaultPython = `# Python Inter 1st Year Lab: Ohm's Law & Squares\nvoltage = 12\nresistance = 240\ncurrent_ma = (voltage / resistance) * 1000\nprint("Current =", round(current_ma, 1), "mA")\n\nfor i in range(5):\n  print(i * i)`;
  const [pythonCode, setPythonCode] = useState(() => savedPrefs.pythonCode ?? defaultPython);
  const [pythonOutput, setPythonOutput] = useState<string[]>(() =>
    runSafePythonSubset(savedPrefs.pythonCode ?? defaultPython)
  );
  const [searchTarget, setSearchTarget] = useState(() => savedPrefs.searchTarget ?? 42);
  const [searchStepIdx, setSearchStepIdx] = useState(0);

  // English Studio sub-experiments
  const [englishExp, setEnglishExp] = useState<'voice' | 'precis'>(() => savedPrefs.englishExp ?? 'voice');
  const [precisText, setPrecisText] = useState(
    () =>
      savedPrefs.precisText ??
      'Virtual labs help remote students connect theory to real causes safely, while daily quizzes and notes solidify exam mastery.'
  );

  // Electronics sub-experiments
  const [elecExp, setElecExp] = useState<'led' | 'resistor' | 'network'>(() => savedPrefs.elecExp ?? 'led');
  const [ledSupplyV, setLedSupplyV] = useState(() => savedPrefs.ledSupplyV ?? 5);
  const [ledForwardV, setLedForwardV] = useState(() => savedPrefs.ledForwardV ?? 2.0);
  const [ledResistorOhms, setLedResistorOhms] = useState(() => savedPrefs.ledResistorOhms ?? 220);

  const [band1, setBand1] = useState(() => savedPrefs.band1 ?? 1); // Brown
  const [band2, setBand2] = useState(() => savedPrefs.band2 ?? 0); // Black
  const [bandMult, setBandMult] = useState(() => savedPrefs.bandMult ?? 2); // Red (x100 => 1k)
  const [tolerance, setTolerance] = useState(() => savedPrefs.tolerance ?? '±5% (Gold)');

  const [networkMode, setNetworkMode] = useState<'series' | 'parallel'>(() => savedPrefs.networkMode ?? 'series');
  const [r1Val, setR1Val] = useState(() => savedPrefs.r1Val ?? 100);
  const [r2Val, setR2Val] = useState(() => savedPrefs.r2Val ?? 220);
  const [netSupplyV, setNetSupplyV] = useState(() => savedPrefs.netSupplyV ?? 9);

  useEffect(() => {
    saveLabPreferences({
      mathExp,
      quadA,
      quadB,
      quadC,
      tangentX,
      matA,
      matB,
      matC,
      matD,
      physicsExp,
      voltage,
      resistance,
      pendulumLength,
      pendulumGravity,
      pendulumAngle,
      incidentAngle,
      mediumN1,
      mediumN2,
      chemExp,
      acidMl,
      baseMl,
      acidMolarity,
      baseMolarity,
      selectedPHValue,
      selectedReaction,
      bioExp,
      specimen,
      objectivePower,
      fineFocus,
      lightIntensity,
      selectedOrganelle,
      selectedOrgan,
      heartRateBpm,
      csExp,
      htmlCode,
      pythonCode,
      searchTarget,
      elecExp,
      ledSupplyV,
      ledForwardV,
      ledResistorOhms,
      band1,
      band2,
      bandMult,
      tolerance,
      networkMode,
      r1Val,
      r2Val,
      netSupplyV,
      englishExp,
      precisText,
    });
  }, [
    mathExp,
    quadA,
    quadB,
    quadC,
    tangentX,
    matA,
    matB,
    matC,
    matD,
    physicsExp,
    voltage,
    resistance,
    pendulumLength,
    pendulumGravity,
    pendulumAngle,
    incidentAngle,
    mediumN1,
    mediumN2,
    chemExp,
    acidMl,
    baseMl,
    acidMolarity,
    baseMolarity,
    selectedPHValue,
    selectedReaction,
    bioExp,
    specimen,
    objectivePower,
    fineFocus,
    lightIntensity,
    selectedOrganelle,
    selectedOrgan,
    heartRateBpm,
    csExp,
    htmlCode,
    pythonCode,
    searchTarget,
    elecExp,
    ledSupplyV,
    ledForwardV,
    ledResistorOhms,
    band1,
    band2,
    bandMult,
    tolerance,
    networkMode,
    r1Val,
    r2Val,
    netSupplyV,
    englishExp,
    precisText,
  ]);

  // Pendulum animation loop
  useEffect(() => {
    if (domain !== 'physics' || physicsExp !== 'pendulum' || !pendulumRunning) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    const startTime = performance.now();
    const omega = Math.sqrt(pendulumGravity / Math.max(0.2, pendulumLength));

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      setPendulumSwingDeg(pendulumAngle * Math.cos(omega * elapsedSec));
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [domain, physicsExp, pendulumRunning, pendulumLength, pendulumGravity, pendulumAngle]);

  const ohmsResult = useMemo(() => computeOhmsLaw(voltage, resistance), [voltage, resistance]);
  const pendulumResult = useMemo(
    () => computePendulumMetrics(pendulumLength, pendulumGravity, pendulumAngle),
    [pendulumLength, pendulumGravity, pendulumAngle]
  );
  const opticsResult = useMemo(
    () => computeSnellRefraction(incidentAngle, mediumN1, mediumN2),
    [incidentAngle, mediumN1, mediumN2]
  );
  const chemResult = useMemo(
    () => computeAcidBaseNeutralization(acidMl, acidMolarity, baseMl, baseMolarity),
    [acidMl, acidMolarity, baseMl, baseMolarity]
  );
  const ledResult = useMemo(
    () => computeLedCircuit(ledSupplyV, ledForwardV, ledResistorOhms),
    [ledSupplyV, ledForwardV, ledResistorOhms]
  );
  const networkResult = useMemo(
    () => computeResistorSeriesParallel(r1Val, r2Val, networkMode, netSupplyV),
    [r1Val, r2Val, networkMode, netSupplyV]
  );

  const bandResistanceOhms = (band1 * 10 + band2) * BAND_COLORS[bandMult].mult;
  const formattedBandResistance =
    bandResistanceOhms >= 1_000_000
      ? `${(bandResistanceOhms / 1_000_000).toFixed(2)} MΩ`
      : bandResistanceOhms >= 1_000
        ? `${(bandResistanceOhms / 1_000).toFixed(2)} kΩ`
        : `${bandResistanceOhms} Ω`;

  const focusBlurPx = Math.abs(85 - fineFocus) * 0.14;
  const totalMagnification = 10 * objectivePower;

  const searchTrace = useMemo(
    () => computeBinarySearchTrace(BINARY_SEARCH_ARRAY, searchTarget),
    [searchTarget]
  );

  const titrationCurvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let ml = 0; ml <= 100; ml += 5) {
      const res = computeAcidBaseNeutralization(acidMl, acidMolarity, ml, baseMolarity);
      const x = 22 + (ml / 100) * 196;
      const y = 122 - (res.pH / 14) * 104;
      pts.push(`${ml === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [acidMl, acidMolarity, baseMolarity]);

  const pendulumEnergy = useMemo(() => {
    const maxAngleRad = (Math.max(1, pendulumAngle) * Math.PI) / 180;
    const curAngleRad = (pendulumSwingDeg * Math.PI) / 180;
    const maxHeightRatio = 1 - Math.cos(maxAngleRad);
    const curHeightRatio = 1 - Math.cos(curAngleRad);
    const pePct = maxHeightRatio > 0 ? Math.min(100, Math.max(0, Math.round((curHeightRatio / maxHeightRatio) * 100))) : 0;
    const kePct = 100 - pePct;
    return { pePct, kePct };
  }, [pendulumAngle, pendulumSwingDeg]);

  const practicedLabsCount = useMemo(() => countPracticedLabDomains(completedLabIds), [completedLabIds]);

  const ledActiveHex = useMemo(() => {
    if (ledForwardV <= 2.05) return '#ef4444';
    if (ledForwardV <= 2.5) return '#22c55e';
    return '#38bdf8';
  }, [ledForwardV]);

  return (
    <div className="space-y-6">
      {/* Header + Honest Simulation Disclaimer */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Virtual Subject &amp; Science Laboratories</h1>
          <p className="text-sm text-slate-600 mt-1">
            Virtual Simulation — Not a Real Laboratory Experiment. Explore Mathematics, Physics, Chemistry, Biology,
            Coding, Electronics, and English interactively.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span className="font-mono tabular-nums font-semibold text-slate-950">{practicedLabsCount} / 7</span>
          <span>labs practiced</span>
        </div>
      </div>

      {/* 7 Lab Domain Tabs */}
      <div role="tablist" aria-label="Laboratory domains" className="flex flex-wrap gap-2">
        {LAB_DOMAINS.map((tab) => {
          const Icon = tab.icon;
          const active = domain === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setDomain(tab.id);
                onDomainChange?.(tab.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#070d1f] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-400 hover:text-slate-950'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* MATHEMATICS LAB */}
      {domain === 'math' && (
        <MathLab
          mathExp={mathExp}
          setMathExp={setMathExp}
          quadA={quadA}
          setQuadA={setQuadA}
          quadB={quadB}
          setQuadB={setQuadB}
          quadC={quadC}
          setQuadC={setQuadC}
          tangentX={tangentX}
          setTangentX={setTangentX}
          matA={matA}
          setMatA={setMatA}
          matB={matB}
          setMatB={setMatB}
          matC={matC}
          setMatC={setMatC}
          matD={matD}
          setMatD={setMatD}
          onRecordLabRun={onRecordLabRun}
        />
      )}

      {/* PHYSICS LAB */}
      {domain === 'physics' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
            {[
              { id: 'ohms' as const, label: "Ohm's Law Circuit" },
              { id: 'pendulum' as const, label: 'Simple Pendulum' },
              { id: 'optics' as const, label: 'Reflection & Refraction' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPhysicsExp(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  physicsExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {physicsExp === 'ohms' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Interactive Stage */}
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-bold">Ohm’s Law DC Circuit Bench</h2>
                    <p className="text-xs text-sky-200/75">Formula: V = I × R · Power: P = V × I</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (ohmsRunning) {
                          setOhmsRunning(false);
                        } else {
                          setOhmsRunning(true);
                          onRecordLabRun('physics-ohms-law', "Physics: Ohm's Law");
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                    >
                      {ohmsRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{ohmsRunning ? 'Pause Circuit' : 'Start Experiment'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoltage(12);
                        setResistance(100);
                        setOhmsRunning(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#13203b] hover:bg-[#1e3056] rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Circuit SVG + Live I-V Characteristic Plot */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 my-2">
                  <div className="sm:col-span-7 bg-[#040814] border border-blue-950/70 rounded-xl p-3 flex items-center">
                    <svg viewBox="0 0 420 220" className="w-full h-48" role="img" aria-label="Ohm's Law circuit diagram">
                      <rect
                        x="55"
                        y="40"
                        width="310"
                        height="140"
                        rx="16"
                        fill="none"
                        stroke={ohmsRunning ? '#38bdf8' : '#475569'}
                        strokeWidth="4"
                      />
                      <rect x="35" y="85" width="40" height="50" rx="6" fill="#0b1426" stroke="#60a5fa" strokeWidth="2" />
                      <text x="55" y="114" textAnchor="middle" fill="#bae6fd" fontSize="12" fontFamily="monospace">
                        {voltage}V
                      </text>

                      <rect x="165" y="24" width="90" height="32" rx="6" fill="#13203b" stroke="#f59e0b" strokeWidth="2" />
                      <text x="210" y="44" textAnchor="middle" fill="#fef3c7" fontSize="12" fontFamily="monospace">
                        {resistance} Ω
                      </text>

                      <circle cx="365" cy="110" r="24" fill="#0b1426" stroke={ohmsRunning ? '#34d399' : '#64748b'} strokeWidth="2.5" />
                      <text x="365" y="106" textAnchor="middle" fill={ohmsRunning ? '#6ee7b7' : '#94a3b8'} fontSize="10" fontFamily="monospace">
                        I
                      </text>
                      <text x="365" y="120" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="monospace">
                        {ohmsRunning ? `${ohmsResult.currentMilliAmps}mA` : '0.0mA'}
                      </text>

                      <text x="210" y="168" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="sans-serif">
                        {ohmsRunning ? `Conventional Current: ${ohmsResult.currentAmps} A` : 'Circuit Switch Open (Paused)'}
                      </text>
                    </svg>
                  </div>

                  {/* Live I-V Curve */}
                  <div className="sm:col-span-5 bg-[#040814] border border-blue-950/70 rounded-xl p-3 flex flex-col justify-between">
                    <p className="text-[11px] font-mono text-sky-300">Live I–V Slope (1/R)</p>
                    <svg viewBox="0 0 180 140" className="w-full h-36" aria-label="Voltage versus Current linear plot">
                      <line x1="26" y1="14" x2="26" y2="116" stroke="#475569" strokeWidth="1.5" />
                      <line x1="26" y1="116" x2="168" y2="116" stroke="#475569" strokeWidth="1.5" />
                      {(() => {
                        const maxMa = Math.max(240, ohmsResult.currentMilliAmps);
                        const endMa = (24 / Math.max(1, resistance)) * 1000;
                        const endY = Math.max(18, 116 - Math.min(1, endMa / maxMa) * 94);
                        const ptX = 26 + (voltage / 24) * 134;
                        const ptY = Math.max(18, 116 - Math.min(1, (ohmsRunning ? ohmsResult.currentMilliAmps : 0) / maxMa) * 94);
                        return (
                          <>
                            <line x1="26" y1="116" x2="160" y2={endY} stroke="#38bdf8" strokeWidth="2.5" />
                            <circle cx={ptX} cy={ptY} r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                          </>
                        );
                      })()}
                      <text x="95" y="132" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                        0–24 V
                      </text>
                    </svg>
                  </div>
                </div>

                {/* Live Result Readouts */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Current (I)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-emerald-400" data-testid="ohms-current">
                      {ohmsRunning ? ohmsResult.currentMilliAmps : '0.0'} mA
                    </p>
                    <p className="text-[11px] font-mono text-sky-200/60">
                      {ohmsRunning ? `${ohmsResult.currentAmps} A` : 'Switch open'}
                    </p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Power (P)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-sky-300">
                      {ohmsRunning ? ohmsResult.powerWatts : '0.00'} W
                    </p>
                    <p className="text-[11px] font-mono text-sky-200/60">P = V × I</p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Resistance (R)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-amber-300">
                      {resistance} Ω
                    </p>
                    <p className="text-[11px] font-mono text-sky-200/60">Ohmic load</p>
                  </div>
                </div>
              </div>

              {/* Control & Observation Deck */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                    <Sliders className="w-4 h-4 text-blue-600" />
                    <span>Apparatus Controls</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('physics-ohms-law', "Physics: Ohm's Law")}
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    Log Observation
                  </button>
                </div>

                <div>
                  <label htmlFor="ohms-voltage" className="flex justify-between text-sm font-medium text-slate-700 mb-1.5">
                    <span>Supply Voltage (V)</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-950">{voltage} V</span>
                  </label>
                  <input
                    id="ohms-voltage"
                    type="range"
                    min={1}
                    max={24}
                    step={1}
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <label htmlFor="ohms-resistance" className="flex justify-between text-sm font-medium text-slate-700 mb-1.5">
                    <span>Circuit Resistance (R)</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-950">{resistance} Ω</span>
                  </label>
                  <input
                    id="ohms-resistance"
                    type="range"
                    min={10}
                    max={1000}
                    step={10}
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-3 text-xs text-slate-600 leading-relaxed">
                  <div>
                    <p className="font-semibold text-slate-950">Objective</p>
                    <p>Verify that current I varies directly with voltage V and inversely with resistance R.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-950">Instructions</p>
                    <p>1. Set Voltage to 12 V and Resistance to 100 Ω. 2. Double Voltage to 24 V and observe current double on the I–V curve.</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-950">Live Observation</p>
                    <p>
                      {ohmsRunning ? (
                        <>
                          At {voltage} V across {resistance} Ω, current is{' '}
                          <strong className="text-slate-950 font-mono">{ohmsResult.currentMilliAmps} mA</strong> and thermal power is{' '}
                          <strong className="text-slate-950 font-mono">{ohmsResult.powerWatts} W</strong>.
                        </>
                      ) : (
                        'Circuit switch is open. Click Start Experiment to close the loop and measure current.'
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-950">Conclusion</p>
                    <p>V / I remains constant for a fixed ohmic resistor, confirming Ohm’s Law.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {physicsExp === 'pendulum' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold">Simple Pendulum Harmonic Motion</h2>
                    <p className="text-xs text-sky-200/75">Formula: T = 2π √(L / g) · Mechanical Energy Conservation</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPendulumRunning((p) => !p);
                        onRecordLabRun('physics-pendulum', 'Physics: Simple Pendulum');
                      }}
                      className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                    >
                      {pendulumRunning ? 'Pause Motion' : 'Start Experiment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPendulumLength(1.0);
                        setPendulumGravity(9.81);
                        setPendulumAngle(12);
                        setPendulumRunning(true);
                      }}
                      className="px-3 py-2 text-xs font-medium bg-[#13203b] hover:bg-[#1e3056] rounded-lg cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-4 flex flex-col items-center gap-3">
                  <svg viewBox="0 0 320 220" className="w-full max-w-sm h-48" role="img" aria-label="Animated simple pendulum">
                    <line x1="60" y1="20" x2="260" y2="20" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="160" y1="20" x2="160" y2="195" stroke="#1e293b" strokeDasharray="4 4" strokeWidth="1.5" />
                    {(() => {
                      const rad = (pendulumSwingDeg * Math.PI) / 180;
                      const pxLen = 60 + pendulumLength * 52;
                      const bobX = 160 + pxLen * Math.sin(rad);
                      const bobY = 20 + pxLen * Math.cos(rad);
                      return (
                        <>
                          <line x1="160" y1="20" x2={bobX} y2={bobY} stroke="#7dd3fc" strokeWidth="2.5" />
                          <circle cx={bobX} cy={bobY} r="14" fill="#2563eb" stroke="#bae6fd" strokeWidth="2" />
                        </>
                      );
                    })()}
                  </svg>

                  {/* Live KE vs PE Exchange Bars */}
                  <div className="w-full grid grid-cols-2 gap-3 text-[11px] font-mono">
                    <div>
                      <div className="flex justify-between text-emerald-300 mb-1">
                        <span>Kinetic Energy (KE)</span>
                        <span>{pendulumEnergy.kePct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-400 transition-all duration-75" style={{ width: `${pendulumEnergy.kePct}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-amber-300 mb-1">
                        <span>Potential Energy (PE)</span>
                        <span>{pendulumEnergy.pePct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-amber-400 transition-all duration-75" style={{ width: `${pendulumEnergy.pePct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Time Period (T)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                      {pendulumResult.periodSeconds} s
                    </p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Frequency (f)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-sky-300">
                      {pendulumResult.frequencyHz} Hz
                    </p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Max Speed</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-amber-300">
                      {pendulumResult.maxVelocityMs} m/s
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <h3 className="text-sm font-semibold text-slate-950">Pendulum Parameters</h3>
                <div>
                  <label htmlFor="pendulum-len" className="flex justify-between text-sm font-medium text-slate-700 mb-1.5">
                    <span>String Length (L)</span>
                    <span className="font-mono tabular-nums font-semibold">{pendulumLength.toFixed(2)} m</span>
                  </label>
                  <input
                    id="pendulum-len"
                    type="range"
                    min={0.3}
                    max={2.2}
                    step={0.1}
                    value={pendulumLength}
                    onChange={(e) => setPendulumLength(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="pendulum-angle" className="flex justify-between text-sm font-medium text-slate-700 mb-1.5">
                    <span>Release Angle (θ)</span>
                    <span className="font-mono tabular-nums font-semibold">{pendulumAngle}°</span>
                  </label>
                  <input
                    id="pendulum-angle"
                    type="range"
                    min={5}
                    max={25}
                    step={1}
                    value={pendulumAngle}
                    onChange={(e) => setPendulumAngle(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label htmlFor="pendulum-gravity" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Gravity Environment (g)
                  </label>
                  <select
                    id="pendulum-gravity"
                    value={pendulumGravity}
                    onChange={(e) => setPendulumGravity(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value={9.81}>Earth (9.81 m/s²)</option>
                    <option value={1.62}>Moon (1.62 m/s²)</option>
                    <option value={3.71}>Mars (3.71 m/s²)</option>
                    <option value={24.79}>Jupiter (24.79 m/s²)</option>
                  </select>
                </div>
                <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 space-y-2">
                  <p><strong className="text-slate-950">Observation:</strong> Kinetic energy peaks at the bottom equilibrium while potential energy peaks at maximum swing.</p>
                  <p><strong className="text-slate-950">Conclusion:</strong> Period depends on √(L/g) and is independent of bob mass.</p>
                </div>
              </div>
            </div>
          )}

          {physicsExp === 'optics' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold">Reflection &amp; Snell’s Law Refraction</h2>
                    <p className="text-xs text-sky-200/75">n₁ sin θ₁ = n₂ sin θ₂</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('physics-optics', 'Physics: Ray Optics')}
                    className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                  >
                    Log Observation
                  </button>
                </div>

                <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-4">
                  <svg viewBox="0 0 400 220" className="w-full h-52" role="img" aria-label="Ray refraction diagram">
                    <rect x="0" y="110" width="400" height="110" fill="#0f2347" opacity="0.7" />
                    <line x1="0" y1="110" x2="400" y2="110" stroke="#64748b" strokeWidth="2" />
                    <line x1="200" y1="10" x2="200" y2="210" stroke="#475569" strokeDasharray="4 4" strokeWidth="1.5" />

                    {(() => {
                      const r1 = (opticsResult.incidentDeg * Math.PI) / 180;
                      const ix = 200 - 110 * Math.sin(r1);
                      const iy = 110 - 110 * Math.cos(r1);
                      const rx = 200 + 110 * Math.sin(r1);
                      const ry = 110 - 110 * Math.cos(r1);
                      const refRad = opticsResult.refractedDeg !== null ? (opticsResult.refractedDeg * Math.PI) / 180 : 0;
                      const tx = 200 + 110 * Math.sin(refRad);
                      const ty = 110 + 110 * Math.cos(refRad);
                      return (
                        <>
                          <line x1={ix} y1={iy} x2="200" y2="110" stroke="#38bdf8" strokeWidth="3" />
                          <line x1="200" y1="110" x2={rx} y2={ry} stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 3" />
                          {!opticsResult.totalInternalReflection && (
                            <line x1="200" y1="110" x2={tx} y2={ty} stroke="#34d399" strokeWidth="3" />
                          )}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Incident Angle</p>
                    <p className="text-lg font-bold font-mono text-sky-300">{opticsResult.incidentDeg}°</p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Reflected Angle</p>
                    <p className="text-lg font-bold font-mono text-amber-300">{opticsResult.reflectedDeg}°</p>
                  </div>
                  <div className="bg-[#0b1426] border border-blue-950/60 rounded-xl p-3">
                    <p className="text-xs text-sky-200/75">Refracted Angle</p>
                    <p className="text-lg font-bold font-mono text-emerald-400">
                      {opticsResult.totalInternalReflection ? 'TIR (Reflected)' : `${opticsResult.refractedDeg}°`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-950">Optical Medium Controls</h3>
                <div>
                  <label htmlFor="inc-angle" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Incident Angle (θ₁)</span>
                    <span className="font-mono font-semibold">{incidentAngle}°</span>
                  </label>
                  <input
                    id="inc-angle"
                    type="range"
                    min={5}
                    max={85}
                    value={incidentAngle}
                    onChange={(e) => setIncidentAngle(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="n1-select" className="block text-sm font-medium text-slate-700 mb-1">
                    Medium 1 (n₁)
                  </label>
                  <select
                    id="n1-select"
                    value={mediumN1}
                    onChange={(e) => setMediumN1(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value={1.0}>Air (n = 1.00)</option>
                    <option value={1.33}>Water (n = 1.33)</option>
                    <option value={1.5}>Crown Glass (n = 1.50)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="n2-select" className="block text-sm font-medium text-slate-700 mb-1">
                    Medium 2 (n₂)
                  </label>
                  <select
                    id="n2-select"
                    value={mediumN2}
                    onChange={(e) => setMediumN2(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value={1.0}>Air (n = 1.00)</option>
                    <option value={1.33}>Water (n = 1.33)</option>
                    <option value={1.5}>Crown Glass (n = 1.50)</option>
                    <option value={2.42}>Diamond (n = 2.42)</option>
                  </select>
                </div>
                <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                  Try setting Medium 1 = Glass (1.50) and Medium 2 = Air (1.00) with angle &gt; 42° to observe Total
                  Internal Reflection.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CHEMISTRY LAB */}
      {domain === 'chemistry' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
            {[
              { id: 'titration' as const, label: 'Acid–Base Titration' },
              { id: 'ph' as const, label: 'pH Scale Simulator' },
              { id: 'reactions' as const, label: 'Chemical Reactions' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setChemExp(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  chemExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {chemExp === 'titration' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold">HCl + NaOH Acid–Base Titration</h2>
                    <p className="text-xs text-sky-200/75">HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l)</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTitrationActive(true);
                        onRecordLabRun('chemistry-titration', 'Chemistry: Acid-Base Titration');
                      }}
                      className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                    >
                      Start Experiment
                    </button>
                    <button
                      type="button"
                      onClick={() => setBaseMl((v) => Math.min(100, v + 5))}
                      className="px-3 py-2 text-xs font-semibold bg-sky-700 hover:bg-sky-600 rounded-lg cursor-pointer"
                    >
                      +5 mL NaOH
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAcidMl(50);
                        setBaseMl(40);
                        setAcidMolarity(0.1);
                        setBaseMolarity(0.1);
                      }}
                      className="px-3 py-2 text-xs font-medium bg-[#13203b] hover:bg-[#1e3056] rounded-lg cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Flask + Live Titration Curve */}
                <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
                  <div className="sm:col-span-4 flex justify-center">
                    <svg viewBox="0 0 180 200" className="w-36 h-40" role="img" aria-label="Titration flask">
                      <rect x="85" y="6" width="10" height="44" rx="2" fill="#64748b" />
                      {titrationActive && <circle cx="90" cy="64" r="3" fill="#38bdf8" />}
                      <path
                        d="M72 78 L72 105 L32 178 Q28 188 40 188 L140 188 Q152 188 148 178 L108 105 L108 78 Z"
                        fill="#0b1426"
                        stroke="#94a3b8"
                        strokeWidth="3"
                      />
                      <path
                        d="M46 154 L134 154 L146 178 Q149 185 138 185 L42 185 Q31 185 34 178 Z"
                        fill={chemResult.indicatorHex}
                        opacity="0.88"
                      />
                    </svg>
                  </div>

                  <div className="sm:col-span-4 space-y-2.5 text-center sm:text-left">
                    <div>
                      <p className="text-xs text-sky-200/75">Solution pH</p>
                      <p className="text-4xl font-bold font-mono tabular-nums text-white" data-testid="chem-ph-value">
                        {chemResult.pH.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-sky-200/75">Classification</p>
                      <p className="text-base font-semibold text-sky-300">{chemResult.classification}</p>
                    </div>
                    <p className="text-xs font-mono text-sky-200/75">
                      pOH: {chemResult.pOH.toFixed(2)} · Vol: {chemResult.totalVolumeMl} mL
                    </p>
                  </div>

                  {/* Live Titration Curve SVG */}
                  <div className="sm:col-span-4 bg-[#0b1426] border border-blue-950/60 rounded-lg p-2.5">
                    <p className="text-[10px] font-mono text-sky-300 mb-1">Titration Curve (pH vs NaOH mL)</p>
                    <svg viewBox="0 0 230 140" className="w-full h-28" aria-label="Titration pH curve">
                      <line x1="22" y1="18" x2="22" y2="122" stroke="#475569" strokeWidth="1.2" />
                      <line x1="22" y1="122" x2="218" y2="122" stroke="#475569" strokeWidth="1.2" />
                      <line x1="22" y1={122 - (7 / 14) * 104} x2="218" y2={122 - (7 / 14) * 104} stroke="#10b981" strokeDasharray="3 3" strokeWidth="1" />
                      <path d={titrationCurvePoints} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
                      <circle
                        cx={22 + (baseMl / 100) * 196}
                        cy={122 - (chemResult.pH / 14) * 104}
                        r="4.5"
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-950">Reagent Volume &amp; Molarity</h3>
                <div>
                  <label htmlFor="acid-vol" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Acid Volume (HCl)</span>
                    <span className="font-mono font-semibold">{acidMl} mL</span>
                  </label>
                  <input
                    id="acid-vol"
                    type="range"
                    min={10}
                    max={100}
                    value={acidMl}
                    onChange={(e) => setAcidMl(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="base-vol" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Base Volume (NaOH)</span>
                    <span className="font-mono font-semibold">{baseMl} mL</span>
                  </label>
                  <input
                    id="base-vol"
                    type="range"
                    min={0}
                    max={100}
                    value={baseMl}
                    onChange={(e) => setBaseMl(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="acid-m" className="block text-xs font-medium text-slate-600 mb-1">
                      HCl Molarity
                    </label>
                    <select
                      id="acid-m"
                      value={acidMolarity}
                      onChange={(e) => setAcidMolarity(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    >
                      <option value={0.05}>0.05 M</option>
                      <option value={0.1}>0.10 M</option>
                      <option value={0.2}>0.20 M</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="base-m" className="block text-xs font-medium text-slate-600 mb-1">
                      NaOH Molarity
                    </label>
                    <select
                      id="base-m"
                      value={baseMolarity}
                      onChange={(e) => setBaseMolarity(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                    >
                      <option value={0.05}>0.05 M</option>
                      <option value={0.1}>0.10 M</option>
                      <option value={0.2}>0.20 M</option>
                    </select>
                  </div>
                </div>
                <p className="text-xs text-slate-600 pt-3 border-t border-slate-100 leading-relaxed">
                  <strong>Observation:</strong> Watch the S-shaped titration curve climb steeply past the equivalence
                  point when moles of H⁺ equal moles of OH⁻ (pH 7.00).
                </p>
              </div>
            </div>
          )}

          {chemExp === 'ph' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">Universal pH Scale Explorer (0–14)</h2>
                  <p className="text-sm text-slate-600">Select a common substance or drag the pH slider.</p>
                </div>
                <div
                  className="px-5 py-3 rounded-xl text-white font-mono text-lg font-bold"
                  style={{ backgroundColor: getPHIndicatorColor(selectedPHValue) }}
                >
                  pH {selectedPHValue.toFixed(1)}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Battery Acid', ph: 1.0 },
                  { name: 'Lemon Juice', ph: 2.2 },
                  { name: 'Vinegar', ph: 2.9 },
                  { name: 'Pure Water', ph: 7.0 },
                  { name: 'Baking Soda', ph: 8.3 },
                  { name: 'Soap Solution', ph: 10.2 },
                  { name: 'NaOH Drain Cleaner', ph: 13.4 },
                ].map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => {
                      setSelectedPHValue(sample.ph);
                      onRecordLabRun('chemistry-ph-scale', 'Chemistry: pH Scale');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-blue-500 text-xs font-medium text-slate-950 cursor-pointer"
                  >
                    {sample.name} ({sample.ph})
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="ph-slider" className="block text-sm font-medium text-slate-700 mb-2">
                  Custom pH Value: <span className="font-mono font-bold">{selectedPHValue.toFixed(1)}</span>
                </label>
                <input
                  id="ph-slider"
                  type="range"
                  min={0}
                  max={14}
                  step={0.1}
                  value={selectedPHValue}
                  onChange={(e) => setSelectedPHValue(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
                <div className="h-3 rounded-full mt-2 bg-gradient-to-r from-red-600 via-green-600 to-purple-700" />
              </div>
            </div>
          )}

          {chemExp === 'reactions' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-slate-950">Chemical Reaction Demonstrations</h2>
                <button
                  type="button"
                  onClick={() => {
                    setReactionStarted(true);
                    onRecordLabRun('chemistry-reactions', 'Chemistry: Reactions');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  Start Reaction
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: 'neutralization' as const,
                    title: 'Exothermic Neutralization',
                    eq: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
                    obs: 'Temperature rises by ~6.5 °C as H⁺ and OH⁻ combine to form water.',
                  },
                  {
                    id: 'effervescence' as const,
                    title: 'Carbonate Gas Evolution',
                    eq: 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)↑',
                    obs: 'Brisk colorless CO₂ gas bubbles rise rapidly through the acid solution.',
                  },
                  {
                    id: 'precipitation' as const,
                    title: 'Double Displacement Precipitate',
                    eq: 'AgNO₃(aq) + NaCl(aq) → AgCl(s)↓ + NaNO₃(aq)',
                    obs: 'An insoluble curdy white precipitate of silver chloride settles immediately.',
                  },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setSelectedReaction(r.id);
                      setReactionStarted(false);
                    }}
                    className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                      selectedReaction === r.id ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-950">{r.title}</p>
                    <p className="text-xs font-mono text-blue-800 mt-2">{r.eq}</p>
                    {reactionStarted && selectedReaction === r.id && (
                      <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 mt-3">
                        Observed: {r.obs}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BIOLOGY LAB */}
      {domain === 'biology' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
            {[
              { id: 'microscope' as const, label: 'Virtual Microscope' },
              { id: 'cell' as const, label: 'Cell Structure Explorer' },
              { id: 'anatomy' as const, label: 'Human Anatomy Model' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBioExp(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  bioExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {bioExp === 'microscope' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col items-center">
                <div className="w-full flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold">Optical Microscope Eyepiece</h2>
                    <p className="text-xs text-sky-200/75">
                      Total Magnification: <span className="font-mono text-emerald-300">{totalMagnification}×</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('biology-microscope', 'Biology: Virtual Microscope')}
                    className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                  >
                    Capture Slide
                  </button>
                </div>

                {/* Circular Microscope Field of View */}
                <div
                  className="w-64 h-64 rounded-full border-4 border-blue-950 overflow-hidden relative flex items-center justify-center bg-[#040814] shadow-inner"
                  style={{
                    filter: `blur(${focusBlurPx.toFixed(1)}px) brightness(${0.5 + lightIntensity / 150})`,
                  }}
                >
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    {specimen === 'onion' && (
                      <>
                        <rect x="20" y="25" width="75" height="45" fill="#d9f99d" fillOpacity="0.25" stroke="#84cc16" strokeWidth="2" />
                        <rect x="98" y="25" width="80" height="45" fill="#d9f99d" fillOpacity="0.25" stroke="#84cc16" strokeWidth="2" />
                        <rect x="20" y="75" width="85" height="50" fill="#d9f99d" fillOpacity="0.25" stroke="#84cc16" strokeWidth="2" />
                        <rect x="108" y="75" width="70" height="50" fill="#d9f99d" fillOpacity="0.25" stroke="#84cc16" strokeWidth="2" />
                        <circle cx="55" cy="48" r="7" fill="#3f6212" />
                        <circle cx="138" cy="48" r="7" fill="#3f6212" />
                        <circle cx="62" cy="100" r="8" fill="#3f6212" />
                        <circle cx="142" cy="100" r="7" fill="#3f6212" />
                      </>
                    )}
                    {specimen === 'cheek' && (
                      <>
                        <ellipse cx="80" cy="85" rx="34" ry="26" fill="#93c5fd" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="2" />
                        <circle cx="82" cy="84" r="8" fill="#1d4ed8" />
                        <ellipse cx="132" cy="126" rx="30" ry="22" fill="#93c5fd" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="2" />
                        <circle cx="130" cy="126" r="7" fill="#1d4ed8" />
                      </>
                    )}
                    {specimen === 'stomata' && (
                      <>
                        <ellipse cx="100" cy="100" rx="28" ry="42" fill="#4ade80" fillOpacity="0.35" stroke="#22c55e" strokeWidth="3" />
                        <ellipse cx="100" cy="100" rx="9" ry="24" fill="#040814" stroke="#86efac" strokeWidth="2" />
                      </>
                    )}
                    {specimen === 'blood' && (
                      <>
                        {[
                          [65, 70],
                          [120, 65],
                          [95, 115],
                          [140, 125],
                          [60, 132],
                        ].map(([cx, cy], idx) => (
                          <g key={idx}>
                            <circle cx={cx} cy={cy} r="16" fill="#ef4444" fillOpacity="0.7" stroke="#fca5a5" strokeWidth="1.5" />
                            <circle cx={cx} cy={cy} r="6" fill="#991b1b" fillOpacity="0.6" />
                          </g>
                        ))}
                      </>
                    )}
                  </svg>
                </div>

                <p className="text-xs text-sky-200/80 mt-4">
                  Focus clarity: {focusBlurPx < 1.0 ? 'Sharp in focus' : 'Adjust fine focus near 85% to sharpen image'}
                </p>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-950">Microscope Stage Controls</h3>
                <div>
                  <label htmlFor="specimen-sel" className="block text-sm font-medium text-slate-700 mb-1">
                    Slide Specimen
                  </label>
                  <select
                    id="specimen-sel"
                    value={specimen}
                    onChange={(e) => setSpecimen(e.target.value as typeof specimen)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="onion">Onion Epidermal Cells (Plant)</option>
                    <option value="cheek">Human Cheek Epithelial Cells (Animal)</option>
                    <option value="stomata">Leaf Guard Cells &amp; Stomata</option>
                    <option value="blood">Human Erythrocytes (Red Blood Cells)</option>
                  </select>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-1.5">Objective Lens (10× Eyepiece)</p>
                  <div className="grid grid-cols-4 gap-2">
                    {([4, 10, 40, 100] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setObjectivePower(p)}
                        className={`py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                          objectivePower === p ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p}×
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="fine-focus" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Fine Focus Dial</span>
                    <span className="font-mono font-semibold">{fineFocus}%</span>
                  </label>
                  <input
                    id="fine-focus"
                    type="range"
                    min={40}
                    max={100}
                    value={fineFocus}
                    onChange={(e) => setFineFocus(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="light-int" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Condenser Illumination</span>
                    <span className="font-mono font-semibold">{lightIntensity}%</span>
                  </label>
                  <input
                    id="light-int"
                    type="range"
                    min={20}
                    max={100}
                    value={lightIntensity}
                    onChange={(e) => setLightIntensity(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>
            </div>
          )}

          {bioExp === 'cell' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl p-6">
              <div className="lg:col-span-6 space-y-3">
                <h2 className="text-lg font-bold text-slate-950">Click an Organelle to Inspect</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'nucleus' as const, name: 'Nucleus' },
                    { id: 'mitochondria' as const, name: 'Mitochondrion' },
                    { id: 'chloroplast' as const, name: 'Chloroplast (Plant)' },
                    { id: 'vacuole' as const, name: 'Central Vacuole' },
                    { id: 'membrane' as const, name: 'Plasma Membrane' },
                  ].map((org) => (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => {
                        setSelectedOrganelle(org.id);
                        onRecordLabRun('biology-cell', 'Biology: Cell Explorer');
                      }}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold cursor-pointer ${
                        selectedOrganelle === org.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      {org.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6 bg-[#f8fafc] border border-slate-200 rounded-xl p-5">
                {selectedOrganelle === 'nucleus' && (
                  <>
                    <h3 className="text-base font-bold text-slate-950">Nucleus — Genetic Control Center</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Surrounded by a double nuclear envelope with pores, the nucleus stores chromosomal DNA and
                      coordinates transcription into mRNA.
                    </p>
                  </>
                )}
                {selectedOrganelle === 'mitochondria' && (
                  <>
                    <h3 className="text-base font-bold text-slate-950">Mitochondrion — ATP Powerhouse</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Site of aerobic cellular respiration (Krebs cycle &amp; oxidative phosphorylation), converting
                      glucose derivatives into usable ATP energy.
                    </p>
                  </>
                )}
                {selectedOrganelle === 'chloroplast' && (
                  <>
                    <h3 className="text-base font-bold text-slate-950">Chloroplast — Photosynthesis</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Found in plant cells; chlorophyll inside thylakoid grana captures light energy to convert CO₂ and
                      water into glucose and oxygen.
                    </p>
                  </>
                )}
                {selectedOrganelle === 'vacuole' && (
                  <>
                    <h3 className="text-base font-bold text-slate-950">Central Vacuole — Turgor &amp; Storage</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Maintains osmotic turgor pressure against the plant cell wall while storing water, ions, and
                      solutes.
                    </p>
                  </>
                )}
                {selectedOrganelle === 'membrane' && (
                  <>
                    <h3 className="text-base font-bold text-slate-950">Plasma Membrane — Selective Barrier</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Phospholipid bilayer embedded with channel proteins regulating osmosis, active transport, and cell
                      signaling.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {bioExp === 'anatomy' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">Human Physiology &amp; Organ Systems</h2>
                  <p className="text-sm text-slate-600">Select an organ system and adjust heart rate to observe cardiac output.</p>
                </div>
                <div className="font-mono text-sm font-semibold text-blue-700">
                  Cardiac Output: {((heartRateBpm * 70) / 1000).toFixed(2)} L/min
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'heart' as const, title: 'Heart & Circulation', note: '4 chambers pump oxygenated blood via the aorta (stroke volume ≈ 70 mL).' },
                  { id: 'lungs' as const, title: 'Lungs & Alveoli', note: 'Gas exchange diffuses O₂ into pulmonary capillaries and expels CO₂.' },
                  { id: 'brain' as const, title: 'Brain & Neurons', note: 'Action potentials propagate along myelinated axons across synapses.' },
                  { id: 'stomach' as const, title: 'Digestive System', note: 'Enzymes like pepsin and amylase hydrolyze macromolecules into absorbable monomers.' },
                ].map((organ) => (
                  <button
                    key={organ.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrgan(organ.id);
                      onRecordLabRun('biology-anatomy', 'Biology: Human Anatomy');
                    }}
                    className={`p-4 rounded-xl border text-left cursor-pointer ${
                      selectedOrgan === organ.id ? 'border-blue-600 bg-blue-50/60' : 'border-slate-200'
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-950">{organ.title}</p>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{organ.note}</p>
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="bpm-slider" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>Simulated Heart Rate</span>
                  <span className="font-mono font-semibold">{heartRateBpm} BPM</span>
                </label>
                <input
                  id="bpm-slider"
                  type="range"
                  min={55}
                  max={160}
                  value={heartRateBpm}
                  onChange={(e) => setHeartRateBpm(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* COMPUTER SCIENCE LAB */}
      {domain === 'cs' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
            {[
              { id: 'html' as const, label: 'HTML / CSS Playground' },
              { id: 'python' as const, label: 'Python Programming Runner' },
              { id: 'algorithm' as const, label: 'Binary Search Visualizer' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCsExp(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  csExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {csExp === 'html' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <label htmlFor="html-editor" className="text-sm font-bold text-slate-950">
                    HTML &amp; CSS Editor
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRenderedHtml(htmlCode);
                      onRecordLabRun('cs-html', 'CS: HTML Playground');
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    Run Preview
                  </button>
                </div>
                <textarea
                  id="html-editor"
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  rows={12}
                  className="w-full font-mono text-xs bg-[#040814] text-slate-100 rounded-xl p-4 border border-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
                <p className="text-sm font-bold text-slate-950 mb-3">Live Sandboxed Browser Output</p>
                <iframe
                  title="HTML Playground Preview"
                  sandbox="allow-scripts"
                  srcDoc={renderedHtml}
                  className="w-full flex-1 min-h-[260px] rounded-xl border border-slate-200 bg-[#f8fafc]"
                />
              </div>
            </div>
          )}

          {csExp === 'python' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <label htmlFor="python-editor" className="text-sm font-bold text-slate-950">
                    Python Exercise Editor
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        setPythonOutput(runSafePythonSubset(pythonCode));
                        onRecordLabRun('cs-python', 'CS: Python Lab');
                      } catch (err) {
                        setPythonOutput([`Error: ${err instanceof Error ? err.message : 'Check syntax'}`]);
                      }
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    Run Python
                  </button>
                </div>
                <textarea
                  id="python-editor"
                  value={pythonCode}
                  onChange={(e) => setPythonCode(e.target.value)}
                  rows={10}
                  className="w-full font-mono text-xs bg-[#040814] text-slate-100 rounded-xl p-4 border border-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-[#070d1f] text-white rounded-2xl p-5 flex flex-col">
                <p className="text-sm font-bold mb-3">Simulated Python Console Output</p>
                <div
                  data-testid="python-console-output"
                  className="flex-1 bg-[#040814] border border-blue-950/70 rounded-xl p-4 font-mono text-xs text-emerald-300 space-y-1.5 overflow-auto"
                >
                  {pythonOutput.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {csExp === 'algorithm' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-[#070d1f] text-white rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Binary Search O(log n) Stepper</h2>
                    <p className="text-xs text-sky-200/75">Click any sorted array element or pick a target to trace mid-point halving.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('cs-algorithm', 'CS: Binary Search Visualizer')}
                    className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                  >
                    Record Experiment
                  </button>
                </div>

                {(() => {
                  const activeStep =
                    searchTrace.steps[Math.min(searchStepIdx, Math.max(0, searchTrace.steps.length - 1))];
                  return (
                    <>
                      <div className="grid grid-cols-4 sm:grid-cols-11 gap-2">
                        {BINARY_SEARCH_ARRAY.map((val, idx) => {
                          const inWindow = activeStep ? idx >= activeStep.low && idx <= activeStep.high : false;
                          const isMid = activeStep?.mid === idx;
                          const isFound = activeStep?.status === 'found' && isMid;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => {
                                setSearchTarget(val);
                                setSearchStepIdx(0);
                              }}
                              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                                isFound
                                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                  : isMid
                                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                                    : inWindow
                                      ? 'bg-blue-600/25 border-blue-500/60 text-white'
                                      : 'bg-[#040814] border-slate-800 text-slate-500'
                              }`}
                            >
                              <span className="block text-[10px] font-mono text-slate-400">[{idx}]</span>
                              <span className="block text-sm font-bold font-mono">{val}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#040814] border border-blue-950/70 rounded-xl p-4">
                        {activeStep ? (
                          <p className="text-xs font-mono text-sky-200">
                            Step {activeStep.step}/{searchTrace.steps.length}: low={activeStep.low}, mid={activeStep.mid} ({activeStep.midVal}), high={activeStep.high} →{' '}
                            <strong className={activeStep.status === 'found' ? 'text-emerald-300' : 'text-amber-300'}>
                              {activeStep.status === 'found'
                                ? `FOUND ${searchTarget} at index ${activeStep.mid}`
                                : activeStep.status === 'go-right'
                                  ? 'Target > mid, search right half'
                                  : 'Target < mid, search left half'}
                            </strong>
                          </p>
                        ) : (
                          <p className="text-xs font-mono text-amber-300">Target {searchTarget} not found in array.</p>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={searchStepIdx <= 0}
                            onClick={() => setSearchStepIdx((i) => Math.max(0, i - 1))}
                            className="px-3 py-1.5 text-xs font-semibold bg-[#13203b] disabled:opacity-40 rounded-lg cursor-pointer"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={searchStepIdx >= searchTrace.steps.length - 1}
                            onClick={() => setSearchStepIdx((i) => Math.min(searchTrace.steps.length - 1, i + 1))}
                            className="px-3 py-1.5 text-xs font-semibold bg-blue-600 disabled:opacity-40 rounded-lg cursor-pointer"
                          >
                            Next Step
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-950">Target &amp; Complexity</h3>
                <div>
                  <label htmlFor="search-target" className="block text-xs font-semibold text-slate-700 mb-1">
                    Search Target Value
                  </label>
                  <select
                    id="search-target"
                    value={searchTarget}
                    onChange={(e) => {
                      setSearchTarget(Number(e.target.value));
                      setSearchStepIdx(0);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {BINARY_SEARCH_ARRAY.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                    <option value={50}>50 (Not in array)</option>
                  </select>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs">
                  <p>Binary Search Steps: <strong className="font-mono text-blue-700">{searchTrace.binarySteps}</strong></p>
                  <p>Linear Search Steps: <strong className="font-mono text-slate-800">{searchTrace.linearSteps}</strong></p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ELECTRONICS LAB */}
      {domain === 'electronics' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
            {[
              { id: 'led' as const, label: 'LED Circuit Simulation' },
              { id: 'resistor' as const, label: 'Resistor Color Code' },
              { id: 'network' as const, label: 'Series & Parallel Circuits' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setElecExp(item.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  elecExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {elecExp === 'led' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">LED Current-Limiting Circuit</h2>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('electronics-led', 'Electronics: LED Circuit')}
                    className="px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
                  >
                    Start Experiment
                  </button>
                </div>

                <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-6 flex items-center justify-around gap-6">
                  <div className="flex flex-col items-center">
                    <div
                      data-testid="led-bulb-visual"
                      className="w-16 h-16 rounded-full border-2 border-white/20 transition-all"
                      style={{
                        backgroundColor:
                          ledResult.status === 'off'
                            ? '#1e293b'
                            : ledActiveHex,
                        opacity: ledResult.status === 'off' ? 0.5 : 0.45 + ledResult.brightnessRatio * 0.55,
                        boxShadow:
                          ledResult.status === 'off'
                            ? 'none'
                            : `0 0 ${Math.round(ledResult.brightnessRatio * 30)}px ${
                                ledResult.status === 'overcurrent' ? '#ef4444' : ledActiveHex
                              }`,
                      }}
                    />
                    <span className="text-xs font-mono text-sky-200/80 mt-3">
                      {ledResult.status === 'off' && 'LED OFF (< Forward V)'}
                      {ledResult.status === 'optimal' && 'OPTIMAL BRIGHTNESS'}
                      {ledResult.status === 'overcurrent' && 'OVERCURRENT (> 25 mA)'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p>
                      LED Current:{' '}
                      <strong className="font-mono text-emerald-300">{ledResult.currentMa} mA</strong>
                    </p>
                    <p className="text-xs text-sky-200/75">
                      Recommended min resistor (20 mA):{' '}
                      <strong className="font-mono text-white">{ledResult.recommendedMinOhms} Ω</strong>
                    </p>
                    {ledResult.status === 'overcurrent' && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                        <AlertTriangle className="w-4 h-4" />
                        Increase resistance to protect the LED!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div>
                  <label htmlFor="led-v" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Supply Voltage (V_s)</span>
                    <span className="font-mono font-semibold">{ledSupplyV} V</span>
                  </label>
                  <input
                    id="led-v"
                    type="range"
                    min={1.5}
                    max={12}
                    step={0.5}
                    value={ledSupplyV}
                    onChange={(e) => setLedSupplyV(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="led-vf" className="block text-sm font-medium text-slate-700 mb-1">
                    LED Color (Forward Voltage)
                  </label>
                  <select
                    id="led-vf"
                    value={ledForwardV}
                    onChange={(e) => setLedForwardV(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value={2.0}>Red LED (2.0 V)</option>
                    <option value={2.2}>Green LED (2.2 V)</option>
                    <option value={3.2}>Blue / White LED (3.2 V)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="led-r" className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                    <span>Series Resistor (R)</span>
                    <span className="font-mono font-semibold">{ledResistorOhms} Ω</span>
                  </label>
                  <input
                    id="led-r"
                    type="range"
                    min={20}
                    max={1000}
                    step={10}
                    value={ledResistorOhms}
                    onChange={(e) => setLedResistorOhms(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>
            </div>
          )}

          {elecExp === 'resistor' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">4-Band Resistor Color Code Calculator</h2>
                  <p className="text-sm text-slate-600">Select bands to decode resistance value instantly.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2.5 rounded-xl bg-[#070d1f] text-white font-mono text-lg font-bold">
                    {formattedBandResistance} {tolerance}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('electronics-resistor', 'Electronics: Resistor Color Code')}
                    className="px-3.5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
                  >
                    Record Experiment
                  </button>
                </div>
              </div>

              {/* Painted Resistor SVG */}
              <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-6 flex justify-center">
                <svg viewBox="0 0 360 90" className="w-full max-w-md h-20" role="img" aria-label="4-band resistor">
                  <line x1="20" y1="45" x2="340" y2="45" stroke="#94a3b8" strokeWidth="6" />
                  <rect x="85" y="20" width="190" height="50" rx="12" fill="#e2c799" stroke="#b08d57" strokeWidth="2" />
                  <rect x="112" y="20" width="16" height="50" fill={BAND_COLORS[band1].hex} />
                  <rect x="145" y="20" width="16" height="50" fill={BAND_COLORS[band2].hex} />
                  <rect x="178" y="20" width="16" height="50" fill={BAND_COLORS[bandMult].hex} />
                  <rect
                    data-testid="resistor-band-4"
                    x="232"
                    y="20"
                    width="16"
                    height="50"
                    fill={TOLERANCE_HEX[tolerance] ?? '#ca8a04'}
                  />
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label htmlFor="band-1" className="block text-xs font-medium text-slate-600 mb-1">Band 1 (1st Digit)</label>
                  <select
                    id="band-1"
                    value={band1}
                    onChange={(e) => setBand1(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {BAND_COLORS.slice(1).map((c) => (
                      <option key={c.name} value={c.digit}>{c.name} ({c.digit})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="band-2" className="block text-xs font-medium text-slate-600 mb-1">Band 2 (2nd Digit)</label>
                  <select
                    id="band-2"
                    value={band2}
                    onChange={(e) => setBand2(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {BAND_COLORS.map((c) => (
                      <option key={c.name} value={c.digit}>{c.name} ({c.digit})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="band-mult" className="block text-xs font-medium text-slate-600 mb-1">Multiplier</label>
                  <select
                    id="band-mult"
                    value={bandMult}
                    onChange={(e) => setBandMult(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {BAND_COLORS.map((c, idx) => (
                      <option key={c.name} value={idx}>{c.name} (×{c.mult})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="band-tol" className="block text-xs font-medium text-slate-600 mb-1">Tolerance</label>
                  <select
                    id="band-tol"
                    value={tolerance}
                    onChange={(e) => setTolerance(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="±5% (Gold)">Gold (±5%)</option>
                    <option value="±10% (Silver)">Silver (±10%)</option>
                    <option value="±1% (Brown)">Brown (±1%)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {elecExp === 'network' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">Series vs. Parallel Resistor Network</h2>
                  <p className="text-sm text-slate-600">Compare equivalent resistance and branch current.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setNetworkMode('series')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      networkMode === 'series' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Series (R₁ + R₂)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNetworkMode('parallel')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      networkMode === 'parallel' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Parallel (R₁ ∥ R₂)
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordLabRun('electronics-network', 'Electronics: Resistor Network')}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#070d1f] text-white hover:bg-[#13203b] cursor-pointer"
                  >
                    Record Experiment
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="net-r1" className="flex justify-between text-sm font-medium mb-1">
                    <span>Resistor R₁</span>
                    <span className="font-mono">{r1Val} Ω</span>
                  </label>
                  <input id="net-r1" type="range" min={10} max={1000} step={10} value={r1Val} onChange={(e) => setR1Val(Number(e.target.value))} className="w-full accent-blue-600" />
                </div>
                <div>
                  <label htmlFor="net-r2" className="flex justify-between text-sm font-medium mb-1">
                    <span>Resistor R₂</span>
                    <span className="font-mono">{r2Val} Ω</span>
                  </label>
                  <input id="net-r2" type="range" min={10} max={1000} step={10} value={r2Val} onChange={(e) => setR2Val(Number(e.target.value))} className="w-full accent-sky-600" />
                </div>
                <div>
                  <label htmlFor="net-v" className="flex justify-between text-sm font-medium mb-1">
                    <span>Supply Voltage</span>
                    <span className="font-mono">{netSupplyV} V</span>
                  </label>
                  <input id="net-v" type="range" min={1} max={24} value={netSupplyV} onChange={(e) => setNetSupplyV(Number(e.target.value))} className="w-full accent-emerald-600" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#f8fafc] border border-slate-200 rounded-xl p-4">
                <div>
                  <p className="text-xs text-slate-500">Equivalent Resistance</p>
                  <p className="text-xl font-bold font-mono text-slate-950">{networkResult.equivalentOhms} Ω</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Current</p>
                  <p className="text-xl font-bold font-mono text-blue-700">{networkResult.totalCurrentMa} mA</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Power</p>
                  <p className="text-xl font-bold font-mono text-sky-700">{networkResult.totalPowerMw} mW</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ENGLISH STUDIO */}
      {domain === 'english' && (
        <EnglishLab
          englishExp={englishExp}
          setEnglishExp={setEnglishExp}
          precisText={precisText}
          setPrecisText={setPrecisText}
          onRecordLabRun={onRecordLabRun}
        />
      )}
    </div>
  );
}
