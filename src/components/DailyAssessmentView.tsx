import { Check, Plus, RotateCcw } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  CONSTRUCT_AREAS,
  formatSpanishDate,
  getScoreToneClass,
  getTodayIso,
  MOOD_LABELS,
  ratingToPositivePercent,
} from '../data/seedData';
import {
  AppView,
  ConstructArea,
  DailyEntry,
  MoodLevel,
  PersonalConstruct,
} from '../types/constructs';

interface DailyAssessmentViewProps {
  activeConstructs: PersonalConstruct[];
  entries: DailyEntry[];
  onSaveEntry: (payload: {
    date: string;
    ratings: Record<string, number>;
    mood: MoodLevel;
    trigger: string;
  }) => void;
  onAddConstruct: (payload: {
    positiveTrait: string;
    negativeTrait: string;
    area: ConstructArea;
    description?: string;
  }) => void;
  onNavigateView: (view: AppView) => void;
}

const SCALE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

function buildDefaultRatings(
  constructs: PersonalConstruct[],
  existingEntry?: DailyEntry,
  previousEntry?: DailyEntry
): Record<string, number> {
  const result: Record<string, number> = {};
  constructs.forEach((c) => {
    if (existingEntry && typeof existingEntry.ratings[c.id] === 'number') {
      result[c.id] = existingEntry.ratings[c.id];
    } else if (previousEntry && typeof previousEntry.ratings[c.id] === 'number') {
      result[c.id] = previousEntry.ratings[c.id];
    } else {
      result[c.id] = 5;
    }
  });
  return result;
}

export function DailyAssessmentView({
  activeConstructs,
  entries,
  onSaveEntry,
  onAddConstruct,
  onNavigateView,
}: DailyAssessmentViewProps) {
  const todayIso = getTodayIso();

  const existingEntry = useMemo(
    () => entries.find((e) => e.date === todayIso),
    [entries, todayIso]
  );

  const previousEntry = useMemo(() => {
    const prior = entries.filter((e) => e.date < todayIso);
    return prior.length > 0 ? prior[prior.length - 1] : undefined;
  }, [entries, todayIso]);

  const [ratings, setRatings] = useState<Record<string, number>>(() =>
    buildDefaultRatings(activeConstructs, existingEntry, previousEntry)
  );
  const [mood, setMood] = useState<MoodLevel>(existingEntry?.mood ?? 3);
  const [trigger, setTrigger] = useState<string>(existingEntry?.trigger ?? '');
  const [hoveredCell, setHoveredCell] = useState<{ constructId: string; value: number } | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickPositive, setQuickPositive] = useState('');
  const [quickNegative, setQuickNegative] = useState('');
  const [quickArea, setQuickArea] = useState<ConstructArea>('Emocional');

  useEffect(() => {
    setRatings(buildDefaultRatings(activeConstructs, existingEntry, previousEntry));
    setMood(existingEntry?.mood ?? 3);
    setTrigger(existingEntry?.trigger ?? '');
    setJustSaved(false);
  }, [existingEntry, activeConstructs, previousEntry]);

  const activeAverage = useMemo(() => {
    if (activeConstructs.length === 0) return null;
    const sum = activeConstructs.reduce((acc, c) => acc + (ratings[c.id] ?? 5), 0);
    return sum / activeConstructs.length;
  }, [activeConstructs, ratings]);

  const isDirty = useMemo(() => {
    if (!existingEntry) return true;
    if (existingEntry.mood !== mood) return true;
    if (existingEntry.trigger !== trigger.trim()) return true;
    for (const c of activeConstructs) {
      if ((existingEntry.ratings[c.id] ?? 5) !== (ratings[c.id] ?? 5)) {
        return true;
      }
    }
    return false;
  }, [existingEntry, mood, trigger, activeConstructs, ratings]);

  const handleRatingSelect = (constructId: string, value: number) => {
    setRatings((prev) => ({ ...prev, [constructId]: value }));
    setJustSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEntry({
      date: todayIso,
      ratings,
      mood,
      trigger,
    });
    setJustSaved(true);
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPositive.trim() || !quickNegative.trim()) return;
    onAddConstruct({
      positiveTrait: quickPositive,
      negativeTrait: quickNegative,
      area: quickArea,
    });
    setQuickPositive('');
    setQuickNegative('');
    setShowQuickAdd(false);
  };

  const handleResetToSaved = () => {
    setRatings(buildDefaultRatings(activeConstructs, existingEntry, previousEntry));
    setMood(existingEntry?.mood ?? 3);
    setTrigger(existingEntry?.trigger ?? '');
  };

  const getScaleNodeStyle = (value: number, selectedValue: number, isHovered: boolean) => {
    const isSelected = value === selectedValue;
    if (isSelected) {
      if (value <= 3) return 'bg-teal-700 text-white border-teal-700 shadow-xs';
      if (value <= 6) return 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200 shadow-xs';
      if (value <= 8) return 'bg-amber-700 text-white border-amber-700 shadow-xs';
      return 'bg-rose-700 text-white border-rose-700 shadow-xs';
    }
    if (isHovered) {
      return 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 border-slate-400 dark:border-slate-500';
    }
    return 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:text-slate-900 dark:hover:text-slate-100';
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Today Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Autoevaluación de Hoy
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
            <span className="capitalize text-slate-700 dark:text-slate-200 font-medium">
              {formatSpanishDate(todayIso, 'full')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeConstructs.length} constructos activos</span>
            {activeAverage !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Media actual: {activeAverage.toFixed(1)} / 10 (
                  {ratingToPositivePercent(activeAverage)}% hacia polos deseados)
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={existingEntry ? 'text-teal-700 dark:text-teal-400 font-medium' : 'text-slate-500 dark:text-slate-400'}>
              {existingEntry ? 'Registro de hoy guardado' : 'Pendiente de guardar'}
            </span>
          </div>
        </div>
      </div>

      {/* Empty State: Only the Definir constructos button below the divider line */}
      {activeConstructs.length === 0 ? (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onNavigateView('constructs')}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700"
          >
            <Plus className="w-4 h-4" />
            <span>Definir constructos</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left 8 columns: Bipolar 10-Point Evaluation Matrix */}
          <section
            aria-labelledby="bipolar-grid-heading"
            className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
          >
            <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/50">
              <h2 id="bipolar-grid-heading" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Escala Bipolar de Constructos
              </h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>← 1: Polo positivo</span>
                <span aria-hidden="true">·</span>
                <span>10: Polo opuesto →</span>
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Column Axis Header (Desktop) */}
              <div className="hidden md:grid md:grid-cols-[minmax(150px,1fr)_auto_minmax(150px,1fr)] items-center gap-4 px-5 py-2.5 bg-slate-50/40 dark:bg-slate-800/30 text-xs font-medium text-slate-500 dark:text-slate-400">
                <div>Rasgo positivo (izquierda)</div>
                <div className="text-center w-[340px]">Escala de 10 puntos</div>
                <div className="text-right">Antónimo / polo opuesto (derecha)</div>
              </div>

              {activeConstructs.map((construct) => {
                const value = ratings[construct.id] ?? 5;
                const prevVal = previousEntry?.ratings[construct.id];
                const previewVal =
                  hoveredCell?.constructId === construct.id ? hoveredCell.value : value;
                const positionPct = ((value - 1) / 9) * 100;

                return (
                  <div
                    key={construct.id}
                    className="px-4 sm:px-5 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Mobile Header Row: Positive left, Negative right + continuous spatial bar */}
                    <div className="md:hidden mb-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold text-teal-900 dark:text-teal-300 leading-snug">
                          {construct.positiveTrait}
                        </span>
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 text-right leading-snug">
                          {construct.negativeTrait}
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="mt-2 relative h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
                      >
                        <div
                          className="absolute top-0 bottom-0 left-0 bg-teal-700/25 dark:bg-teal-400/25 transition-all duration-150"
                          style={{ width: `${100 - positionPct}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-2.5 -translate-x-1/2 rounded-full bg-teal-700 dark:bg-teal-400 transition-all duration-150"
                          style={{ left: `${positionPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-[minmax(150px,1fr)_auto_minmax(150px,1fr)] items-center gap-3 md:gap-4">
                      {/* Left: Positive Trait */}
                      <div className="hidden md:block">
                        <div className="text-sm font-semibold text-teal-950 dark:text-teal-200 leading-snug">
                          {construct.positiveTrait}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{construct.area}</div>
                      </div>

                      {/* Center: 10-Point Scale */}
                      <div className="flex flex-col items-center">
                        <div
                          role="radiogroup"
                          aria-label={`Escala de ${construct.positiveTrait} a ${construct.negativeTrait}`}
                          className="grid grid-cols-5 md:grid-cols-10 gap-2 md:gap-1.5 w-full md:w-[340px]"
                        >
                          {SCALE_VALUES.map((num) => {
                            const isSelected = value === num;
                            const isHovered =
                              hoveredCell?.constructId === construct.id &&
                              hoveredCell.value === num;
                            const isPrev = prevVal === num && !isSelected;

                            return (
                              <button
                                key={num}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${num} de 10 entre ${construct.positiveTrait} y ${construct.negativeTrait}`}
                                onClick={() => handleRatingSelect(construct.id, num)}
                                onMouseEnter={() =>
                                  setHoveredCell({ constructId: construct.id, value: num })
                                }
                                onMouseLeave={() => setHoveredCell(null)}
                                className={`relative h-11 md:h-9 rounded-lg md:rounded-md border text-sm md:text-xs font-mono tabular-nums font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${getScaleNodeStyle(
                                  num,
                                  value,
                                  isHovered
                                )}`}
                              >
                                {num}
                                {isPrev && (
                                  <span
                                    title={`Registro anterior: ${prevVal}/10`}
                                    aria-hidden="true"
                                    className="absolute bottom-1 md:-bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Single-line numeric readout */}
                        <div className="mt-2 flex items-center justify-center gap-2 text-xs whitespace-nowrap">
                          <span
                            className={`font-mono tabular-nums font-semibold ${getScoreToneClass(
                              previewVal
                            )}`}
                          >
                            {previewVal}/10
                          </span>
                          {typeof prevVal === 'number' && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                                Anterior: {prevVal}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Right: Negative Antonym */}
                      <div className="hidden md:block text-right">
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-snug">
                          {construct.negativeTrait}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Antónimo</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Add Construct Footer */}
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800">
              {!showQuickAdd ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowQuickAdd(true)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 dark:text-teal-300 hover:text-teal-950 dark:hover:text-teal-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir nuevo par de rasgos aquí</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateView('constructs')}
                    className="min-h-[40px] text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Gestionar constructos
                  </button>
                </div>
              ) : (
                <div className="space-y-3 py-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={quickPositive}
                      onChange={(e) => setQuickPositive(e.target.value)}
                      placeholder="Rasgo positivo (ej. Paciente)"
                      className="h-11 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
                    />
                    <input
                      type="text"
                      value={quickNegative}
                      onChange={(e) => setQuickNegative(e.target.value)}
                      placeholder="Antónimo (ej. Impulsivo)"
                      className="h-11 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
                    />
                    <select
                      value={quickArea}
                      onChange={(e) => setQuickArea(e.target.value as ConstructArea)}
                      aria-label="Área del constructo"
                      className="h-11 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
                    >
                      {CONSTRUCT_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowQuickAdd(false)}
                      className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickAddSubmit}
                      disabled={!quickPositive.trim() || !quickNegative.trim()}
                      className="min-h-[40px] px-4 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-40 rounded-lg cursor-pointer"
                    >
                      Añadir constructo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right 4 columns: Mood & Optional Situational Trigger */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-5 lg:sticky lg:top-22">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Contexto del Día
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Registra tu estado de ánimo y, si lo deseas, la situación o detonante principal de hoy.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Estado de ánimo general
              </label>
              <div
                role="radiogroup"
                aria-label="Estado de ánimo general"
                className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
              >
                {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => {
                  const active = mood === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setMood(lvl);
                        setJustSaved(false);
                      }}
                      className={`min-h-[40px] py-2 px-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {lvl === 3 ? (
                        <>
                          <span className="sm:hidden">Medio</span>
                          <span className="hidden sm:inline">{MOOD_LABELS[lvl].short}</span>
                        </>
                      ) : (
                        MOOD_LABELS[lvl].short
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="daily-trigger" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Situación o detonante principal (opcional)
              </label>
              <textarea
                id="daily-trigger"
                rows={3}
                value={trigger}
                onChange={(e) => {
                  setTrigger(e.target.value);
                  setJustSaved(false);
                }}
                placeholder="Ej. Reunión exigente, descanso insuficiente, conversación importante..."
                className="w-full p-3 text-sm leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-y focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="pt-1 space-y-2.5">
              <button
                type="submit"
                className="w-full h-12 sm:h-11 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 active:bg-teal-900 rounded-xl sm:rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700"
              >
                {justSaved && !isDirty ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Registro de hoy guardado</span>
                  </>
                ) : (
                  <span>{existingEntry ? 'Actualizar registro de hoy' : 'Guardar registro de hoy'}</span>
                )}
              </button>

              {existingEntry && isDirty && (
                <button
                  type="button"
                  onClick={handleResetToSaved}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Descartar cambios sin guardar</span>
                </button>
              )}

              {existingEntry && (
                <p className="text-center text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                  Última edición:{' '}
                  {new Date(existingEntry.updatedAt).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
