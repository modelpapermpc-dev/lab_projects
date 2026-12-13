import React, { useMemo } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { computeMatrix2x2, computeQuadraticAndTangent } from '../../utils/calculations';

interface MathLabProps {
  mathExp: 'quadratic' | 'matrix';
  setMathExp: (v: 'quadratic' | 'matrix') => void;
  quadA: number;
  setQuadA: (v: number) => void;
  quadB: number;
  setQuadB: (v: number) => void;
  quadC: number;
  setQuadC: (v: number) => void;
  tangentX: number;
  setTangentX: (v: number) => void;
  matA: number;
  setMatA: (v: number) => void;
  matB: number;
  setMatB: (v: number) => void;
  matC: number;
  setMatC: (v: number) => void;
  matD: number;
  setMatD: (v: number) => void;
  onRecordLabRun: (labId: string, label: string) => void;
}

export function MathLab({
  mathExp,
  setMathExp,
  quadA,
  setQuadA,
  quadB,
  setQuadB,
  quadC,
  setQuadC,
  tangentX,
  setTangentX,
  matA,
  setMatA,
  matB,
  setMatB,
  matC,
  setMatC,
  matD,
  setMatD,
  onRecordLabRun,
}: MathLabProps) {
  const quad = useMemo(
    () => computeQuadraticAndTangent(quadA, quadB, quadC, tangentX),
    [quadA, quadB, quadC, tangentX]
  );

  const matrix = useMemo(() => computeMatrix2x2(matA, matB, matC, matD), [matA, matB, matC, matD]);

  // Map mathematical coords x in [-6, 6], y in [-8, 8] to SVG 440x280
  const mapX = (x: number) => 220 + x * 32;
  const mapY = (y: number) => 140 - y * 15;

  const parabolaPath = useMemo(() => {
    const pts: string[] = [];
    for (let x = -6; x <= 6.01; x += 0.2) {
      const y = quad.a * x * x + quad.b * x + quad.c;
      const sx = mapX(x).toFixed(1);
      const sy = Math.max(-40, Math.min(320, mapY(y))).toFixed(1);
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx} ${sy}`);
    }
    return pts.join(' ');
  }, [quad]);

  const tangentLine = useMemo(() => {
    const x1 = tangentX - 2.4;
    const x2 = tangentX + 2.4;
    const y1 = quad.yAtTangent + quad.slopeAtTangent * (x1 - tangentX);
    const y2 = quad.yAtTangent + quad.slopeAtTangent * (x2 - tangentX);
    return {
      x1: mapX(x1),
      y1: mapY(y1),
      x2: mapX(x2),
      y2: mapY(y2),
      px: mapX(tangentX),
      py: mapY(quad.yAtTangent),
    };
  }, [quad, tangentX]);

  // Map matrix coords [-3, 3] into SVG 420x280
  const matMapX = (x: number) => 210 + x * 42;
  const matMapY = (y: number) => 140 - y * 36;
  const polygonPts = matrix.transformedUnitSquare.map((p) => `${matMapX(p.x)},${matMapY(p.y)}`).join(' ');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2 w-fit">
        {[
          { id: 'quadratic' as const, label: 'Quadratics & Derivative Tangent' },
          { id: 'matrix' as const, label: '2×2 Matrix Transformation' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMathExp(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mathExp === item.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mathExp === 'quadratic' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold">Quadratic Parabola &amp; Tangent Slope</h2>
                <p className="text-xs text-sky-200/80 font-mono">
                  f(x) = {quad.a}x² {quad.b >= 0 ? '+' : '-'} {Math.abs(quad.b)}x {quad.c >= 0 ? '+' : '-'}{' '}
                  {Math.abs(quad.c)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRecordLabRun('math-quadratic', 'Maths: Quadratic & Tangent Plotter')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Record Experiment</span>
              </button>
            </div>

            <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-3 flex items-center justify-center">
              <svg viewBox="0 0 440 280" className="w-full max-w-[460px] h-auto" aria-label="Parabola and tangent graph">
                {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={mapX(gx)}
                    y1={10}
                    x2={mapX(gx)}
                    y2={270}
                    stroke={gx === 0 ? '#64748b' : '#1e293b'}
                    strokeWidth={gx === 0 ? '1.5' : '1'}
                  />
                ))}
                {[-6, -4, -2, 0, 2, 4, 6].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1={16}
                    y1={mapY(gy)}
                    x2={424}
                    y2={mapY(gy)}
                    stroke={gy === 0 ? '#64748b' : '#1e293b'}
                    strokeWidth={gy === 0 ? '1.5' : '1'}
                  />
                ))}

                <path d={parabolaPath} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />

                <line
                  x1={tangentLine.x1}
                  y1={tangentLine.y1}
                  x2={tangentLine.x2}
                  y2={tangentLine.y2}
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />

                {quad.roots.map((r, idx) => (
                  <g key={`root-${idx}`}>
                    <circle cx={mapX(r)} cy={mapY(0)} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                  </g>
                ))}

                <circle cx={mapX(quad.vertexX)} cy={mapY(quad.vertexY)} r="5" fill="#818cf8" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={tangentLine.px} cy={tangentLine.py} r="6" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />

                <text x="24" y="26" fill="#38bdf8" fontSize="11" fontFamily="monospace">
                  Parabola f(x)
                </text>
                <text x="24" y="42" fill="#f59e0b" fontSize="11" fontFamily="monospace">
                  Tangent f′({tangentX.toFixed(1)}) = {quad.slopeAtTangent}
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Discriminant (Δ)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-sky-300">{quad.delta}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Vertex (h, k)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-indigo-300">
                  ({quad.vertexX}, {quad.vertexY})
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Slope f′(x₀)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-amber-300">{quad.slopeAtTangent}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-950">Function &amp; Calculus Controls</h3>
              <button
                type="button"
                onClick={() => {
                  setQuadA(1);
                  setQuadB(-2);
                  setQuadC(-3);
                  setTangentX(1.5);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <label htmlFor="quad-a">Coefficient a (Curvature)</label>
                  <span className="font-mono text-blue-700 tabular-nums">{quadA.toFixed(1)}</span>
                </div>
                <input
                  id="quad-a"
                  type="range"
                  min={-2}
                  max={2}
                  step={0.5}
                  value={quadA}
                  onChange={(e) => setQuadA(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <label htmlFor="quad-b">Coefficient b (Linear Shift)</label>
                  <span className="font-mono text-blue-700 tabular-nums">{quadB.toFixed(1)}</span>
                </div>
                <input
                  id="quad-b"
                  type="range"
                  min={-6}
                  max={6}
                  step={0.5}
                  value={quadB}
                  onChange={(e) => setQuadB(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <label htmlFor="quad-c">Constant c (Y-Intercept)</label>
                  <span className="font-mono text-blue-700 tabular-nums">{quadC.toFixed(1)}</span>
                </div>
                <input
                  id="quad-c"
                  type="range"
                  min={-5}
                  max={5}
                  step={0.5}
                  value={quadC}
                  onChange={(e) => setQuadC(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <label htmlFor="tangent-x">Tangent Point x₀</label>
                  <span className="font-mono text-amber-700 tabular-nums">{tangentX.toFixed(1)}</span>
                </div>
                <input
                  id="tangent-x"
                  type="range"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={tangentX}
                  onChange={(e) => setTangentX(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2">
              <p className="font-bold text-slate-950">Root &amp; Derivative Analysis</p>
              <p>
                <strong>Root Nature:</strong> {quad.nature}
              </p>
              <p>
                <strong>Real Roots:</strong>{' '}
                {quad.roots.length > 0 ? quad.roots.map((r) => `x = ${r}`).join(', ') : 'None (Δ < 0)'}
              </p>
              <p>
                <strong>Tangent Point:</strong> ({tangentX}, {quad.yAtTangent}) with instantaneous rate{' '}
                <span className="font-mono font-semibold text-blue-700">f′({tangentX}) = {quad.slopeAtTangent}</span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#070d1f] text-white rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold">2×2 Matrix Linear Transformation &amp; Inverse</h2>
                <p className="text-xs text-sky-200/80 font-mono">
                  A = [[{matA}, {matB}], [{matC}, {matD}]]
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRecordLabRun('math-matrix', 'Maths: 2x2 Matrix Visualizer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Record Experiment</span>
              </button>
            </div>

            <div className="bg-[#040814] border border-blue-950/70 rounded-xl p-3 flex items-center justify-center">
              <svg viewBox="0 0 420 280" className="w-full max-w-[440px] h-auto" aria-label="2x2 matrix linear transformation">
                <line x1="20" y1={matMapY(0)} x2="400" y2={matMapY(0)} stroke="#475569" strokeWidth="1.2" />
                <line x1={matMapX(0)} y1="15" x2={matMapX(0)} y2="265" stroke="#475569" strokeWidth="1.2" />

                {/* Reference unit square */}
                <polygon
                  points={`${matMapX(0)},${matMapY(0)} ${matMapX(1)},${matMapY(0)} ${matMapX(1)},${matMapY(1)} ${matMapX(0)},${matMapY(1)}`}
                  fill="rgba(148, 163, 184, 0.12)"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />

                {/* Transformed parallelogram */}
                <polygon
                  points={polygonPts}
                  fill={matrix.invertible ? 'rgba(37, 99, 235, 0.35)' : 'rgba(239, 68, 68, 0.35)'}
                  stroke={matrix.invertible ? '#38bdf8' : '#f87171'}
                  strokeWidth="2.5"
                />

                {/* Basis vectors */}
                <line
                  x1={matMapX(0)}
                  y1={matMapY(0)}
                  x2={matMapX(matA)}
                  y2={matMapY(matC)}
                  stroke="#10b981"
                  strokeWidth="3"
                />
                <line
                  x1={matMapX(0)}
                  y1={matMapY(0)}
                  x2={matMapX(matB)}
                  y2={matMapY(matD)}
                  stroke="#f59e0b"
                  strokeWidth="3"
                />

                <text x="20" y="24" fill="#10b981" fontSize="11" fontFamily="monospace">
                  î′ = ({matA}, {matC})
                </text>
                <text x="20" y="40" fill="#f59e0b" fontSize="11" fontFamily="monospace">
                  ĵ′ = ({matB}, {matD})
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Determinant det(A)</p>
                <p className="text-lg font-bold font-mono tabular-nums text-sky-300">{matrix.det}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Area Scale Factor</p>
                <p className="text-lg font-bold font-mono tabular-nums text-emerald-300">{matrix.areaScale}×</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-[11px] text-slate-400">Inverse Status</p>
                <p className={`text-sm font-bold mt-1 ${matrix.invertible ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {matrix.invertible ? 'Invertible' : 'Singular (det = 0)'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-950">Matrix Entries (Maths 1A)</h3>
              <button
                type="button"
                onClick={() => {
                  setMatA(2);
                  setMatB(0.5);
                  setMatC(0.5);
                  setMatD(1.5);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'mat-a', label: 'a (row 1, col 1)', val: matA, set: setMatA },
                { id: 'mat-b', label: 'b (row 1, col 2)', val: matB, set: setMatB },
                { id: 'mat-c', label: 'c (row 2, col 1)', val: matC, set: setMatC },
                { id: 'mat-d', label: 'd (row 2, col 2)', val: matD, set: setMatD },
              ].map((entry) => (
                <div key={entry.id}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <label htmlFor={entry.id}>{entry.label}</label>
                    <span className="font-mono text-blue-700 tabular-nums">{entry.val}</span>
                  </div>
                  <input
                    id={entry.id}
                    type="range"
                    min={-2.5}
                    max={2.5}
                    step={0.5}
                    value={entry.val}
                    onChange={(e) => entry.set(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-2">
              <p className="font-bold text-slate-950">Inverse Matrix Formula: A⁻¹ = adj(A) / det(A)</p>
              {matrix.inverse ? (
                <p className="font-mono text-blue-800">
                  A⁻¹ = [[{matrix.inverse.a}, {matrix.inverse.b}], [{matrix.inverse.c}, {matrix.inverse.d}]]
                </p>
              ) : (
                <p className="text-amber-700 font-medium">
                  Area collapses to a line when det(A) = 0 — no inverse exists.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
