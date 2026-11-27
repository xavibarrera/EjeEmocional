import { useState } from 'react';
import { ConstructsManagerView } from './components/ConstructsManagerView';
import { DailyAssessmentView } from './components/DailyAssessmentView';
import { EvolutionChartView } from './components/EvolutionChartView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { PdfExportModal } from './components/PdfExportModal';
import { SettingsView } from './components/SettingsView';
import { getTodayIso } from './data/seedData';
import { useConstructStore } from './hooks/useConstructStore';
import { useTheme } from './hooks/useTheme';
import { AppView } from './types/constructs';

export default function App() {
  const {
    constructs,
    activeConstructs,
    archivedConstructs,
    entries,
    saveEntry,
    deleteEntry,
    addConstruct,
    updateConstruct,
    toggleArchiveConstruct,
    deleteConstruct,
    moveConstruct,
    resetEverythingEmpty,
    exportJsonBackup,
    importJsonBackup,
  } = useConstructStore();

  const { preference: themePreference, setPreference: setThemePreference } = useTheme();

  const [activeView, setActiveView] = useState<AppView>('assessment');
  const [historyDate, setHistoryDate] = useState<string>(() => getTodayIso());
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const handleInspectInHistory = (date: string) => {
    setHistoryDate(date);
    setActiveView('history');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header activeView={activeView} onSelectView={setActiveView} />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 pt-5 pb-8 sm:py-8">
        {activeView === 'assessment' && (
          <DailyAssessmentView
            activeConstructs={activeConstructs}
            entries={entries}
            onSaveEntry={saveEntry}
            onAddConstruct={addConstruct}
            onNavigateView={setActiveView}
          />
        )}

        {activeView === 'evolution' && (
          <EvolutionChartView
            constructs={constructs}
            entries={entries}
            onInspectInHistory={handleInspectInHistory}
            onNavigateView={setActiveView}
            onOpenPdfModal={() => setIsPdfModalOpen(true)}
          />
        )}

        {activeView === 'constructs' && (
          <ConstructsManagerView
            activeConstructs={activeConstructs}
            archivedConstructs={archivedConstructs}
            onAddConstruct={addConstruct}
            onUpdateConstruct={updateConstruct}
            onToggleArchive={toggleArchiveConstruct}
            onDeleteConstruct={deleteConstruct}
            onMoveConstruct={moveConstruct}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            constructs={constructs}
            entries={entries}
            selectedDate={historyDate}
            onSelectDate={setHistoryDate}
            onSaveEntry={saveEntry}
            onDeleteEntry={deleteEntry}
            onNavigateView={setActiveView}
            onOpenPdfModal={() => setIsPdfModalOpen(true)}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            themePreference={themePreference}
            onChangeTheme={setThemePreference}
            onExportJson={exportJsonBackup}
            onImportJson={importJsonBackup}
            onResetEmpty={resetEverythingEmpty}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pb-20 md:pb-0">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <span>
            Eje Personal · Seguimiento constructivista de uso personal y clínico
          </span>
          <span>
            Datos guardados localmente en tu navegador · Exportable en PDF y JSON
          </span>
        </div>
      </footer>

      <PdfExportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        constructs={constructs}
        entries={entries}
      />
    </div>
  );
}
