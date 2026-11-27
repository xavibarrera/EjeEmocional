import { Calendar, Check, ChevronLeft, ChevronRight, Edit3, FileDown, Plus, Trash2, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  calculateEntryAverage,
  formatSpanishDate,
  getScoreToneClass,
  getTodayIso,
  MOOD_LABELS,
  toIsoDateString,
} from '../data/seedData';
import { AppView, DailyEntry, MoodLevel, PersonalConstruct } from '../types/constructs';

interface HistoryViewProps {
  constructs: PersonalConstruct[];
  entries: DailyEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSaveEntry: (payload: {
    date: string;
    ratings: Record<string, number>;
    mood: MoodLevel;
    trigger: string;
    notes?: string;
  }) => void;
  onDeleteEntry: (date: string) => void;
  onNavigateView: (view: AppView) => void;
  onOpenPdfModal: () => void;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const SCALE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

function getMonthCells(year: number, monthIndex: number): Array<{ dateIso: string; dayNum: number; inMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: Array<{ dateIso: string; dayNum: number; inMonth: boolean }> = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const dt = new Date(year, monthIndex, -i);
    cells.push({
      dateIso: toIsoDateString(dt),
      dayNum: dt.getDate(),
      inMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    cells.push({
      dateIso: toIsoDateString(dt),
      dayNum: d,
      inMonth: true,
    });
  }

  const trailing = (7 - (cells.length % 7)) % 7;
  for (let d = 1; d <= trailing; d++) {
    const dt = new Date(year, monthIndex + 1, d);
    cells.push({
      dateIso: toIsoDateString(dt),
      dayNum: d,
      inMonth: false,
    });
  }

  return cells;
}

function getScoreIndicatorDotClass(avg: number | null): string {
  if (avg === null) return 'bg-slate-400';
  if (avg <= 3.5) return 'bg-teal-600 dark:bg-teal-400';
  if (avg <= 6.5) return 'bg-slate-500 dark:bg-slate-400';
  if (avg <= 8.0) return 'bg-amber-600 dark:bg-amber-400';
  return 'bg-rose-600 dark:bg-rose-400';
}

export function HistoryView({
  constructs,
  entries,
  selectedDate,
  onSelectDate,
  onSaveEntry,
  onDeleteEntry,
  onNavigateView,
  onOpenPdfModal,
}: HistoryViewProps) {
  const todayIso = getTodayIso();

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return { year: y, month: m - 1 };
  });

  useEffect(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    setViewMonth({ year: y, month: m - 1 });
  }, [selectedDate]);

  const [isEditingSelected, setIsEditingSelected] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const entryByDate = useMemo(() => {
    const map = new Map<string, DailyEntry>();
    entries.forEach((e) => map.set(e.date, e));
    return map;
  }, [entries]);

  const sortedConstructs = useMemo(
    () => [...constructs].sort((a, b) => a.order - b.order),
    [constructs]
  );

  const activeConstructs = useMemo(
    () => sortedConstructs.filter((c) => !c.archived),
    [sortedConstructs]
  );

  const selectedEntry = entryByDate.get(selectedDate);

  const [editRatings, setEditRatings] = useState<Record<string, number>>({});
  const [editMood, setEditMood] = useState<MoodLevel>(3);
  const [editTrigger, setEditTrigger] = useState('');

  useEffect(() => {
    setIsEditingSelected(false);
    setConfirmDelete(false);
  }, [selectedDate]);

  const startInlineEdit = () => {
    const baseRatings: Record<string, number> = {};
    activeConstructs.forEach((c) => {
      baseRatings[c.id] = selectedEntry?.ratings[c.id] ?? 5;
    });
    if (selectedEntry) {
      Object.entries(selectedEntry.ratings).forEach(([k, v]) => {
        if (typeof v === 'number') baseRatings[k] = v;
      });
    }
    setEditRatings(baseRatings);
    setEditMood(selectedEntry?.mood ?? 3);
    setEditTrigger(selectedEntry?.trigger ?? '');
    setIsEditingSelected(true);
  };

  const handleSaveInlineEdit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEntry({
      date: selectedDate,
      ratings: editRatings,
      mood: editMood,
      trigger: editTrigger,
      notes: selectedEntry?.notes,
    });
    setIsEditingSelected(false);
  };

  const calendarCells = useMemo(
    () => getMonthCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );

  const monthLabel = useMemo(() => {
    const dt = new Date(viewMonth.year, viewMonth.month, 1);
    return dt.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  }, [viewMonth.year, viewMonth.month]);

  const monthPrefix = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(2, '0')}`;
  const monthEntryCount = useMemo(
    () => entries.filter((e) => e.date.startsWith(monthPrefix)).length,
    [entries, monthPrefix]
  );

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewMonth.year, viewMonth.month + delta, 1);
    setViewMonth({ year: dt.getFullYear(), month: dt.getMonth() });
  };

  const jumpToToday = () => {
    const [y, m] = todayIso.split('-').map(Number);
    setViewMonth({ year: y, month: m - 1 });
    onSelectDate(todayIso);
  };

  const selectedAvg = selectedEntry
    ? calculateEntryAverage(selectedEntry, constructs, true)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Historial en Calendario
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
            <span>Selecciona cualquier día para consultar o editar su registro.</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {entries.length} {entries.length === 1 ? 'día registrado' : 'días registrados'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPdfModal}
          className="min-h-[42px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Exportar PDF</span>
        </button>
      </div>

      {/* Main Calendar + Day Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left 7 Cols: Monthly Calendar */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/50">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 capitalize">
                {monthLabel}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {monthEntryCount} {monthEntryCount === 1 ? 'registro este mes' : 'registros este mes'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={jumpToToday}
                className="min-h-[38px] px-3 text-xs font-medium text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 rounded-lg transition-colors cursor-pointer"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Mes anterior"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Mes siguiente"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-2.5 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {calendarCells.map((cell) => {
              const entry = entryByDate.get(cell.dateIso);
              const avg = entry ? calculateEntryAverage(entry, constructs, true) : null;
              const isSelected = selectedDate === cell.dateIso;
              const isToday = todayIso === cell.dateIso;
              const isFuture = cell.dateIso > todayIso;

              return (
                <button
                  key={cell.dateIso}
                  type="button"
                  disabled={isFuture}
                  onClick={() => onSelectDate(cell.dateIso)}
                  aria-label={`${formatSpanishDate(cell.dateIso, 'full')}${
                    entry ? ', con registro' : ', sin registro'
                  }`}
                  aria-pressed={isSelected}
                  className={`relative min-h-[54px] sm:min-h-[68px] p-1.5 sm:p-2 flex flex-col items-center justify-between transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                    isFuture
                      ? 'bg-slate-50/40 dark:bg-slate-950/40 text-slate-300 dark:text-slate-700 cursor-not-allowed'
                      : isSelected
                      ? 'bg-teal-50/80 dark:bg-teal-950/60 text-teal-950 dark:text-teal-100 ring-1 ring-inset ring-teal-700 dark:ring-teal-500 cursor-pointer'
                      : cell.inMonth
                      ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer'
                      : 'bg-slate-50/30 dark:bg-slate-950/30 text-slate-400 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-6 h-6 inline-flex items-center justify-center rounded-full text-xs font-mono tabular-nums ${
                      isToday
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                        : isSelected
                        ? 'font-semibold text-teal-900 dark:text-teal-200'
                        : 'font-medium'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  {entry ? (
                    <div className="flex flex-col items-center gap-0.5 mt-1">
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full ${getScoreIndicatorDotClass(avg)}`}
                      />
                      {avg !== null && (
                        <span className="hidden sm:inline text-[10px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {avg.toFixed(1)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="h-3" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" aria-hidden="true" />
              <span>Cerca polo positivo (1–3.5)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-500 dark:bg-slate-400" aria-hidden="true" />
              <span>Intermedio (3.6–6.5)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-600 dark:bg-amber-400" aria-hidden="true" />
              <span>Tendencia opuesta (6.6+)</span>
            </span>
          </div>
        </section>

        {/* Right 5 Cols: Selected Day Detail / Inline Editor */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{selectedDate === todayIso ? 'Hoy' : 'Día seleccionado'}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5 capitalize">
                {formatSpanishDate(selectedDate, 'full')}
              </h2>
            </div>

            {selectedEntry && !isEditingSelected && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={startInlineEdit}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 rounded-md cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>

                {confirmDelete ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteEntry(selectedDate);
                        setConfirmDelete(false);
                      }}
                      className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md cursor-pointer"
                    >
                      Borrar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[38px] px-2 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Eliminar registro"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {isEditingSelected ? (
            <form onSubmit={handleSaveInlineEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Estado de ánimo
                </label>
                <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEditMood(lvl)}
                      className={`min-h-[36px] py-1.5 px-1 text-[11px] font-medium rounded-md cursor-pointer ${
                        editMood === lvl
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {lvl === 3 ? 'Medio' : MOOD_LABELS[lvl].short}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="hist-trigger" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Situación o detonante principal (opcional)
                </label>
                <input
                  id="hist-trigger"
                  type="text"
                  value={editTrigger}
                  onChange={(e) => setEditTrigger(e.target.value)}
                  placeholder="Contexto del día..."
                  className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
                />
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Puntuaciones (1 positivo · 10 opuesto)
                </div>
                {activeConstructs.map((c) => {
                  const val = editRatings[c.id] ?? 5;
                  return (
                    <div key={c.id} className="space-y-1.5 pb-2 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-teal-950 dark:text-teal-200 truncate">{c.positiveTrait}</span>
                        <span className="text-slate-500 dark:text-slate-400 truncate">↔ {c.negativeTrait}</span>
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {SCALE_VALUES.map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setEditRatings((prev) => ({ ...prev, [c.id]: num }))}
                            className={`h-9 sm:h-8 rounded border text-xs font-mono tabular-nums cursor-pointer ${
                              val === num
                                ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingSelected(false)}
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancelar</span>
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar</span>
                </button>
              </div>
            </form>
          ) : selectedEntry ? (
            <>
              <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  Ánimo:{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {MOOD_LABELS[selectedEntry.mood].label}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Media:{' '}
                  <strong className="text-slate-900 dark:text-slate-100 font-mono">
                    {selectedAvg !== null ? `${selectedAvg.toFixed(1)} / 10` : '—'}
                  </strong>
                </span>
              </div>

              {selectedEntry.trigger && (
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Situación o detonante principal
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200 mt-0.5 leading-relaxed">
                    {selectedEntry.trigger}
                  </p>
                </div>
              )}

              {selectedEntry.notes && (
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Notas</div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed whitespace-pre-line">
                    {selectedEntry.notes}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Evaluación por constructo
                </div>
                {sortedConstructs.map((c) => {
                  const score = selectedEntry.ratings[c.id];
                  if (typeof score !== 'number') return null;
                  const pct = ((score - 1) / 9) * 100;
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-800 dark:text-slate-200 font-medium truncate">
                          {c.positiveTrait}
                          <span className="text-slate-400 dark:text-slate-500 font-normal"> ↔ {c.negativeTrait}</span>
                        </span>
                        <span
                          className={`font-mono tabular-nums font-semibold shrink-0 ${getScoreToneClass(
                            score
                          )}`}
                        >
                          {score}/10
                        </span>
                      </div>
                      <div className="relative h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="absolute top-0 bottom-0 left-0 bg-teal-600/25"
                          style={{ width: `${100 - pct}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-full"
                          style={{ left: `${pct}%`, backgroundColor: c.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No hay registro guardado para este día.
              </p>
              {selectedDate === todayIso ? (
                <button
                  type="button"
                  onClick={() => onNavigateView('assessment')}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                >
                  <span>Evaluar hoy</span>
                </button>
              ) : (
                activeConstructs.length > 0 && (
                  <button
                    type="button"
                    onClick={startInlineEdit}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir registro a este día</span>
                  </button>
                )
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
