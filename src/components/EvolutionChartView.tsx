import { ArrowDownRight, ArrowUpRight, Calendar, Minus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  calculateEntryAverage,
  formatSpanishDate,
  getScoreToneClass,
  getTodayIso,
  MOOD_LABELS,
  ratingToPositivePercent,
  shiftIsoDate,
} from '../data/seedData';
import { AppView, DailyEntry, PersonalConstruct, TimeRangeFilter } from '../types/constructs';

interface EvolutionChartViewProps {
  constructs: PersonalConstruct[];
  entries: DailyEntry[];
  onInspectInHistory: (date: string) => void;
  onNavigateView: (view: AppView) => void;
}

type ChartMode = 'constructs' | 'global';

const RANGE_OPTIONS: Array<{ id: TimeRangeFilter; label: string }> = [
  { id: '7d', label: '7 días' },
  { id: '14d', label: '14 días' },
  { id: '30d', label: '30 días' },
  { id: 'all', label: 'Todo' },
];

export function EvolutionChartView({
  constructs,
  entries,
  onInspectInHistory,
  onNavigateView,
}: EvolutionChartViewProps) {
  const [range, setRange] = useState<TimeRangeFilter>('14d');
  const [chartMode, setChartMode] = useState<ChartMode>('constructs');

  const sortedConstructs = useMemo(
    () => [...constructs].filter((c) => !c.archived).sort((a, b) => a.order - b.order),
    [constructs]
  );

  const [visibleIds, setVisibleIds] = useState<string[]>(() =>
    sortedConstructs.map((c) => c.id)
  );

  // Sync visibleIds when new constructs are added
  useEffect(() => {
    setVisibleIds((prev) => {
      const existingSet = new Set(prev);
      const validIds = sortedConstructs.map((c) => c.id);
      const added = validIds.filter((id) => !existingSet.has(id));
      const kept = prev.filter((id) => validIds.includes(id));
      return kept.length === 0 && added.length === 0 ? validIds : [...kept, ...added];
    });
  }, [sortedConstructs]);

  const filteredEntries = useMemo(() => {
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0 || range === 'all') return sorted;
    const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;
    const today = getTodayIso();
    const anchor = sorted[sorted.length - 1].date > today ? sorted[sorted.length - 1].date : today;
    const cutoff = shiftIsoDate(anchor, -(days - 1));
    return sorted.filter((e) => e.date >= cutoff);
  }, [entries, range]);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedDate, setPinnedDate] = useState<string | null>(() =>
    filteredEntries.length > 0 ? filteredEntries[filteredEntries.length - 1].date : null
  );

  useEffect(() => {
    if (filteredEntries.length === 0) {
      setPinnedDate(null);
    } else if (!pinnedDate || !filteredEntries.some((e) => e.date === pinnedDate)) {
      setPinnedDate(filteredEntries[filteredEntries.length - 1].date);
    }
  }, [filteredEntries, pinnedDate]);

  const inspectedEntry = useMemo(() => {
    if (hoveredIdx !== null && filteredEntries[hoveredIdx]) {
      return filteredEntries[hoveredIdx];
    }
    return filteredEntries.find((e) => e.date === pinnedDate) ?? filteredEntries[filteredEntries.length - 1];
  }, [filteredEntries, hoveredIdx, pinnedDate]);

  const toggleConstruct = (id: string) => {
    setVisibleIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const soloConstruct = (id: string) => {
    if (visibleIds.length === 1 && visibleIds[0] === id) {
      setVisibleIds(sortedConstructs.map((c) => c.id));
    } else {
      setVisibleIds([id]);
    }
  };

  // SVG Coordinate Geometry
  const svgW = 820;
  const svgH = 340;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 42;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const getX = (idx: number, total: number) => {
    if (total <= 1) return padL + plotW / 2;
    return padL + (idx / (total - 1)) * plotW;
  };

  // Y maps 1 (Positive Pole) to top (padT) and 10 (Negative Pole) to bottom (padT + plotH)
  const getYScore = (score: number) => {
    const clamped = Math.min(10, Math.max(1, score));
    return padT + ((clamped - 1) / 9) * plotH;
  };

  // Mood 5 -> top (1), Mood 1 -> bottom (10) mapped smoothly onto the same vertical space
  const getYMood = (mood: number) => {
    const mapped = 10 - ((mood - 1) / 4) * 9;
    return getYScore(mapped);
  };

  // Period Summary Stats
  const periodStats = useMemo(() => {
    if (filteredEntries.length === 0) return null;
    const avgs = filteredEntries
      .map((e) => calculateEntryAverage(e, constructs, true))
      .filter((v): v is number => v !== null);
    const meanScore = avgs.length > 0 ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null;
    const meanMood =
      filteredEntries.reduce((sum, e) => sum + e.mood, 0) / filteredEntries.length;

    let deltaScore: number | null = null;
    if (avgs.length >= 4) {
      const mid = Math.floor(avgs.length / 2);
      const firstHalf = avgs.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
      const secondHalf = avgs.slice(mid).reduce((a, b) => a + b, 0) / (avgs.length - mid);
      deltaScore = firstHalf - secondHalf; // positive = moved closer to 1 (positive pole)
    }

    return { meanScore, meanMood, deltaScore };
  }, [filteredEntries, constructs]);

  if (entries.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
        <h1 className="text-xl font-semibold text-slate-900">
          Evolución Temporal de Constructos
        </h1>
        <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
          Registra tu primera autoevaluación diaria para visualizar cómo fluctúan tus rasgos y estado de ánimo a lo largo del tiempo.
        </p>
        <button
          type="button"
          onClick={() => onNavigateView('assessment')}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
        >
          Registrar primera entrada
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Evolución de Personalidad y Ánimo
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500">
            <span className="tabular-nums">{filteredEntries.length} días en este periodo</span>
            {periodStats?.meanScore !== null && periodStats?.meanScore !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Media: {periodStats.meanScore.toFixed(1)} / 10 (
                  {ratingToPositivePercent(periodStats.meanScore)}% alineación positiva)
                </span>
              </>
            )}
            {periodStats && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Ánimo medio: {periodStats.meanMood.toFixed(1)} / 5
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
          {/* Chart Mode Segmented Control */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setChartMode('constructs')}
              className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMode === 'constructs'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Por constructos
            </button>
            <button
              type="button"
              onClick={() => setChartMode('global')}
              className={`flex-1 sm:flex-initial min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartMode === 'global'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Media global y ánimo
            </button>
          </div>

          {/* Date Range Segmented Control */}
          <div className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  range === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chart + Day Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Chart Panel */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="text-xs text-slate-500">
              <span className="font-medium text-teal-800">Arriba (1)</span> = Polo positivo
              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-rose-800">Abajo (10)</span> = Polo opuesto
            </div>
            <div className="text-xs text-slate-400">
              Toca un punto para fijar ese día
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-sm text-slate-500">
              No hay registros dentro del rango de fechas seleccionado.
            </div>
          ) : (
            <div className="relative w-full">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto select-none touch-manipulation"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Horizontal gridlines for 1, 3, 5, 7, 10 */}
                {[1, 3, 5, 7, 10].map((tick) => {
                  const yPos = getYScore(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={yPos}
                        x2={svgW - padR}
                        y2={yPos}
                        stroke={tick === 5 ? '#CBD5E1' : '#F1F5F9'}
                        strokeDasharray={tick === 5 ? '4 4' : undefined}
                        strokeWidth={1}
                      />
                      <text
                        x={padL - 8}
                        y={yPos + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[13px] md:text-[11px] font-mono tabular-nums"
                      >
                        {tick === 1 ? '1 (+)' : tick === 10 ? '10 (-)' : tick}
                      </text>
                    </g>
                  );
                })}

                {/* X-axis dates */}
                {filteredEntries.map((entry, idx) => {
                  const step = Math.max(1, Math.ceil(filteredEntries.length / 5));
                  const showTick =
                    idx === 0 || idx === filteredEntries.length - 1 || idx % step === 0;
                  if (!showTick) return null;
                  const xPos = getX(idx, filteredEntries.length);
                  return (
                    <text
                      key={entry.id}
                      x={xPos}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-400 text-[13px] md:text-[11px] font-mono tabular-nums"
                    >
                      {formatSpanishDate(entry.date, 'short')}
                    </text>
                  );
                })}

                {/* Mode: Individual Constructs */}
                {chartMode === 'constructs' &&
                  sortedConstructs
                    .filter((c) => visibleIds.includes(c.id))
                    .map((c) => {
                      const points = filteredEntries
                        .map((entry, idx) => {
                          const val = entry.ratings[c.id];
                          if (typeof val !== 'number') return null;
                          return {
                            x: getX(idx, filteredEntries.length),
                            y: getYScore(val),
                            val,
                            date: entry.date,
                          };
                        })
                        .filter(
                          (pt): pt is { x: number; y: number; val: number; date: string } =>
                            pt !== null
                        );

                      if (points.length === 0) return null;
                      const pathD = points
                        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                        .join(' ');

                      return (
                        <g key={c.id}>
                          <path
                            d={pathD}
                            fill="none"
                            stroke={c.color}
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.9}
                          />
                          {points.map((pt) => {
                            const isActive =
                              inspectedEntry?.date === pt.date;
                            return (
                              <circle
                                key={`${c.id}-${pt.date}`}
                                cx={pt.x}
                                cy={pt.y}
                                r={isActive ? 5.5 : 3.5}
                                fill={isActive ? c.color : '#FFFFFF'}
                                stroke={c.color}
                                strokeWidth={2}
                              />
                            );
                          })}
                        </g>
                      );
                    })}

                {/* Mode: Global Average & Mood Overlay */}
                {chartMode === 'global' && (() => {
                  const avgPoints = filteredEntries
                    .map((entry, idx) => {
                      const avg = calculateEntryAverage(entry, constructs, true);
                      if (avg === null) return null;
                      return {
                        x: getX(idx, filteredEntries.length),
                        y: getYScore(avg),
                        val: avg,
                        date: entry.date,
                      };
                    })
                    .filter(
                      (pt): pt is { x: number; y: number; val: number; date: string } =>
                        pt !== null
                    );

                  const moodPoints = filteredEntries.map((entry, idx) => ({
                    x: getX(idx, filteredEntries.length),
                    y: getYMood(entry.mood),
                    mood: entry.mood,
                    date: entry.date,
                  }));

                  const avgPath = avgPoints
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                    .join(' ');

                  const moodPath = moodPoints
                    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
                    .join(' ');

                  const areaPath =
                    avgPoints.length > 1
                      ? `${avgPath} L ${avgPoints[avgPoints.length - 1].x.toFixed(1)} ${(
                          padT + plotH
                        ).toFixed(1)} L ${avgPoints[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
                      : '';

                  return (
                    <g>
                      {areaPath && <path d={areaPath} fill="#0F766E" opacity={0.07} />}
                      <path
                        d={moodPath}
                        fill="none"
                        stroke="#D97706"
                        strokeWidth={2.25}
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                      />
                      <path
                        d={avgPath}
                        fill="none"
                        stroke="#0F766E"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {moodPoints.map((pt) => (
                        <circle
                          key={`mood-${pt.date}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={inspectedEntry?.date === pt.date ? 5 : 3.5}
                          fill="#FFFFFF"
                          stroke="#D97706"
                          strokeWidth={2}
                        />
                      ))}
                      {avgPoints.map((pt) => (
                        <circle
                          key={`avg-${pt.date}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={inspectedEntry?.date === pt.date ? 5.5 : 4}
                          fill={inspectedEntry?.date === pt.date ? '#0F766E' : '#FFFFFF'}
                          stroke="#0F766E"
                          strokeWidth={2.25}
                        />
                      ))}
                    </g>
                  );
                })()}

                {/* Active / Hovered Vertical Crosshair & Interactive Hit Columns */}
                {filteredEntries.map((entry, idx) => {
                  const xPos = getX(idx, filteredEntries.length);
                  const colW =
                    filteredEntries.length <= 1 ? plotW : plotW / (filteredEntries.length - 1);
                  const isHighlighted =
                    hoveredIdx === idx || (hoveredIdx === null && pinnedDate === entry.date);

                  return (
                    <g key={`hit-${entry.id}`}>
                      {isHighlighted && (
                        <line
                          x1={xPos}
                          y1={padT}
                          x2={xPos}
                          y2={padT + plotH}
                          stroke="#0F766E"
                          strokeWidth={1.25}
                          strokeDasharray="3 3"
                          opacity={0.6}
                        />
                      )}
                      <rect
                        x={xPos - colW / 2}
                        y={padT}
                        width={colW}
                        height={plotH}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onClick={() => setPinnedDate(entry.date)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Legend / Interactive Construct Toggles */}
          {chartMode === 'constructs' ? (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-medium text-slate-600">
                  Constructos visibles (toca para alternar)
                </span>
                {visibleIds.length < sortedConstructs.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleIds(sortedConstructs.map((c) => c.id))}
                    className="min-h-[36px] px-2 text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
                  >
                    Mostrar todos
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {sortedConstructs.map((c) => {
                  const active = visibleIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleConstruct(c.id)}
                      onDoubleClick={() => soloConstruct(c.id)}
                      className={`min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white border-slate-300 text-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: active ? c.color : '#CBD5E1' }}
                      />
                      <span>{c.positiveTrait}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-6 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-teal-700 inline-block shrink-0" aria-hidden="true" />
                <span>Media global de constructos (1 = positivo, 10 = negativo)</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-0.5 border-t-2 border-dashed border-amber-600 inline-block shrink-0"
                  aria-hidden="true"
                />
                <span>Estado de ánimo general (5 = óptimo, 1 = muy bajo)</span>
              </div>
            </div>
          )}
        </section>

        {/* Adjacent Day Inspector Panel */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          {inspectedEntry ? (
            <>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hoveredIdx !== null ? 'Vista previa' : 'Día seleccionado'}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mt-0.5 capitalize">
                    {formatSpanishDate(inspectedEntry.date, 'full')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectInHistory(inspectedEntry.date)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Ver en historial</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span>
                  Ánimo: <strong className="text-slate-900">{MOOD_LABELS[inspectedEntry.mood].label}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Media:{' '}
                  <strong className="text-slate-900 font-mono">
                    {calculateEntryAverage(inspectedEntry, constructs, true)?.toFixed(1) ?? '—'} / 10
                  </strong>
                </span>
              </div>

              {inspectedEntry.trigger && (
                <div>
                  <div className="text-xs font-medium text-slate-500">Situación o detonante</div>
                  <p className="text-sm text-slate-800 mt-0.5">{inspectedEntry.trigger}</p>
                </div>
              )}

              {inspectedEntry.notes && (
                <div>
                  <div className="text-xs font-medium text-slate-500">Notas</div>
                  <p className="text-sm text-slate-700 leading-relaxed mt-0.5">
                    {inspectedEntry.notes}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="text-xs font-medium text-slate-500">Puntuaciones del día</div>
                {sortedConstructs.map((c) => {
                  const score = inspectedEntry.ratings[c.id];
                  if (typeof score !== 'number') return null;
                  return (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 truncate">{c.positiveTrait}</span>
                      <span
                        className={`font-mono tabular-nums font-semibold shrink-0 ${getScoreToneClass(
                          score
                        )}`}
                      >
                        {score} / 10
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-500 py-8 text-center">
              Selecciona un punto en la gráfica para consultar sus notas y puntuaciones.
            </div>
          )}
        </aside>
      </div>

      {/* Period Construct Balance Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Balance por Constructo en el Periodo
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Posición media entre tu rasgo positivo deseado (izquierda) y su antónimo (derecha).
            </p>
          </div>
          {periodStats?.deltaScore !== null && periodStats?.deltaScore !== undefined && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 tabular-nums">
              {periodStats.deltaScore >= 0.3 ? (
                <>
                  <ArrowUpRight className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="text-teal-800">
                    Avance global +{periodStats.deltaScore.toFixed(1)} pts hacia polos positivos
                  </span>
                </>
              ) : periodStats.deltaScore <= -0.3 ? (
                <>
                  <ArrowDownRight className="w-4 h-4 text-rose-700 shrink-0" />
                  <span className="text-rose-800">
                    Desplazamiento {periodStats.deltaScore.toFixed(1)} pts hacia polos opuestos
                  </span>
                </>
              ) : (
                <>
                  <Minus className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Tendencia global estable</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="divide-y divide-slate-200">
          {sortedConstructs.map((c) => {
            const vals = filteredEntries
              .map((e) => e.ratings[c.id])
              .filter((v): v is number => typeof v === 'number');
            const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;

            let trendDiff: number | null = null;
            if (vals.length >= 4) {
              const mid = Math.floor(vals.length / 2);
              const first = vals.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
              const second = vals.slice(mid).reduce((a, b) => a + b, 0) / (vals.length - mid);
              trendDiff = first - second;
            }

            const markerPct = avg !== null ? ((avg - 1) / 9) * 100 : 50;

            return (
              <div
                key={c.id}
                className="px-4 sm:px-5 py-3.5"
              >
                {/* Mobile layout: Poles + Score header, then full-width bar */}
                <div className="md:hidden space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-sm font-medium text-teal-950 truncate">
                        {c.positiveTrait}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs tabular-nums font-mono shrink-0">
                      <span className="font-semibold text-slate-900">
                        {avg !== null ? `${avg.toFixed(1)}/10` : '—'}
                      </span>
                      {trendDiff !== null && Math.abs(trendDiff) >= 0.3 && (
                        <span className={trendDiff > 0 ? 'text-teal-700' : 'text-rose-700'}>
                          {trendDiff > 0 ? `+${trendDiff.toFixed(1)}` : trendDiff.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 left-0 bg-teal-600/25"
                      style={{ width: `${100 - markerPct}%` }}
                    />
                    {avg !== null && (
                      <div
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-white shadow-xs"
                        style={{ left: `${markerPct}%`, backgroundColor: c.color }}
                      />
                    )}
                  </div>
                  <div className="text-right text-xs text-slate-500 truncate">
                    ↔ {c.negativeTrait}
                  </div>
                </div>

                {/* Desktop 12-col layout */}
                <div className="hidden md:grid md:grid-cols-12 items-center gap-4">
                  <div className="md:col-span-3 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="text-sm font-medium text-teal-950 truncate">
                      {c.positiveTrait}
                    </span>
                  </div>

                  <div className="md:col-span-4 flex items-center gap-3">
                    <div className="relative flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-teal-600/25"
                        style={{ width: `${100 - markerPct}%` }}
                      />
                      {avg !== null && (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-white shadow-xs"
                          style={{ left: `${markerPct}%`, backgroundColor: c.color }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-3 text-sm text-slate-600 text-right truncate">
                    {c.negativeTrait}
                  </div>

                  <div className="md:col-span-2 flex items-center justify-end gap-3 text-xs tabular-nums font-mono">
                    <span className="font-semibold text-slate-900">
                      {avg !== null ? `${avg.toFixed(1)} / 10` : '—'}
                    </span>
                    {trendDiff !== null && Math.abs(trendDiff) >= 0.3 && (
                      <span className={trendDiff > 0 ? 'text-teal-700' : 'text-rose-700'}>
                        {trendDiff > 0 ? `+${trendDiff.toFixed(1)}` : trendDiff.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
