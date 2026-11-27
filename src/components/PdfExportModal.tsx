import { FileDown, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { getTodayIso, shiftIsoDate } from '../data/seedData';
import { DailyEntry, PdfExportOptions, PersonalConstruct, TimeRangeFilter } from '../types/constructs';
import { filterEntriesForReport, generateClinicalPdfReport } from '../utils/pdfExport';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  constructs: PersonalConstruct[];
  entries: DailyEntry[];
}

export function PdfExportModal({
  isOpen,
  onClose,
  constructs,
  entries,
}: PdfExportModalProps) {
  const today = getTodayIso();
  const [patientLabel, setPatientLabel] = useState('');
  const [psychologistName, setPsychologistName] = useState('');
  const [range, setRange] = useState<TimeRangeFilter | 'custom'>('14d');
  const [customStartDate, setCustomStartDate] = useState(() => shiftIsoDate(today, -30));
  const [customEndDate, setCustomEndDate] = useState(today);
  const [includeConstructSummary, setIncludeConstructSummary] = useState(true);
  const [includeEvolutionChart, setIncludeEvolutionChart] = useState(true);
  const [includeDailyNotes, setIncludeDailyNotes] = useState(true);

  const options: PdfExportOptions = useMemo(
    () => ({
      patientLabel,
      psychologistName,
      range,
      customStartDate,
      customEndDate,
      includeConstructSummary,
      includeEvolutionChart,
      includeDailyNotes,
    }),
    [
      patientLabel,
      psychologistName,
      range,
      customStartDate,
      customEndDate,
      includeConstructSummary,
      includeEvolutionChart,
      includeDailyNotes,
    ]
  );

  const matchingEntries = useMemo(
    () => filterEntriesForReport(entries, options),
    [entries, options]
  );

  if (!isOpen) return null;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    generateClinicalPdfReport(constructs, entries, options);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-xl shadow-lg max-h-[90vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <span className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" aria-hidden="true" />
        </div>
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 id="pdf-modal-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Exportar Informe Clínico en PDF
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Documento estructurado para compartir con tu psicólogo en sesión.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pdf-patient" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nombre o iniciales (opcional)
              </label>
              <input
                id="pdf-patient"
                type="text"
                value={patientLabel}
                onChange={(e) => setPatientLabel(e.target.value)}
                placeholder="Ej. J. M."
                className="w-full h-11 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label htmlFor="pdf-psychologist" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Psicólogo / profesional (opcional)
              </label>
              <input
                id="pdf-psychologist"
                type="text"
                value={psychologistName}
                onChange={(e) => setPsychologistName(e.target.value)}
                placeholder="Ej. Dra. García"
                className="w-full h-11 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Periodo incluido en el informe
            </label>
            <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: '7d', label: '7 días' },
                  { id: '14d', label: '14 días' },
                  { id: '30d', label: '30 días' },
                  { id: 'all', label: 'Todo' },
                  { id: 'custom', label: 'Fechas' },
                ] as Array<{ id: TimeRangeFilter | 'custom'; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRange(item.id)}
                  className={`min-h-[38px] py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    range === item.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {range === 'custom' && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Desde</label>
                  <input
                    type="date"
                    value={customStartDate}
                    max={customEndDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full h-10 sm:h-9 px-2.5 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Hasta</label>
                  <input
                    type="date"
                    value={customEndDate}
                    min={customStartDate}
                    max={today}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full h-10 sm:h-9 px-2.5 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Secciones del documento
            </span>
            <label className="min-h-[40px] flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeConstructSummary}
                onChange={(e) => setIncludeConstructSummary(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-teal-700 focus:ring-teal-700"
              />
              <span>Tabla de constructos bipolares y promedios</span>
            </label>
            <label className="min-h-[40px] flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeEvolutionChart}
                onChange={(e) => setIncludeEvolutionChart(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-teal-700 focus:ring-teal-700"
              />
              <span>Gráfica vectorial de evolución temporal</span>
            </label>
            <label className="min-h-[40px] flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDailyNotes}
                onChange={(e) => setIncludeDailyNotes(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-teal-700 focus:ring-teal-700"
              />
              <span>Bitácora cronológica con detonantes y puntuaciones</span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums text-center sm:text-left">
              {matchingEntries.length}{' '}
              {matchingEntries.length === 1 ? 'registro incluido' : 'registros incluidos'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] sm:min-h-[38px] flex-1 sm:flex-initial px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700 sm:border-transparent rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={matchingEntries.length === 0}
                className="min-h-[44px] sm:min-h-[38px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Descargar PDF</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
