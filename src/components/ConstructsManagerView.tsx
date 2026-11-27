import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { CONSTRUCT_AREAS, CONSTRUCT_COLORS } from '../data/seedData';
import { ConstructArea, PersonalConstruct } from '../types/constructs';

interface ConstructsManagerViewProps {
  activeConstructs: PersonalConstruct[];
  archivedConstructs: PersonalConstruct[];
  onAddConstruct: (payload: {
    positiveTrait: string;
    negativeTrait: string;
    area: ConstructArea;
    description?: string;
  }) => void;
  onUpdateConstruct: (
    id: string,
    updates: Partial<
      Pick<PersonalConstruct, 'positiveTrait' | 'negativeTrait' | 'area' | 'description' | 'color'>
    >
  ) => void;
  onToggleArchive: (id: string) => void;
  onDeleteConstruct: (id: string) => void;
  onMoveConstruct: (id: string, direction: 'up' | 'down') => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onResetEmpty: () => void;
}

export function ConstructsManagerView({
  activeConstructs,
  archivedConstructs,
  onAddConstruct,
  onUpdateConstruct,
  onToggleArchive,
  onDeleteConstruct,
  onMoveConstruct,
  onExportJson,
  onImportJson,
  onResetEmpty,
}: ConstructsManagerViewProps) {
  const [positiveTrait, setPositiveTrait] = useState('');
  const [negativeTrait, setNegativeTrait] = useState('');
  const [area, setArea] = useState<ConstructArea>('Emocional');
  const [description, setDescription] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPositive, setEditPositive] = useState('');
  const [editNegative, setEditNegative] = useState('');
  const [editArea, setEditArea] = useState<ConstructArea>('Emocional');
  const [editDescription, setEditDescription] = useState('');
  const [editColor, setEditColor] = useState(CONSTRUCT_COLORS[0]);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!positiveTrait.trim() || !negativeTrait.trim()) return;
    onAddConstruct({
      positiveTrait,
      negativeTrait,
      area,
      description,
    });
    setPositiveTrait('');
    setNegativeTrait('');
    setDescription('');
  };

  const startEditing = (c: PersonalConstruct) => {
    setEditingId(c.id);
    setEditPositive(c.positiveTrait);
    setEditNegative(c.negativeTrait);
    setEditArea(c.area);
    setEditDescription(c.description ?? '');
    setEditColor(c.color);
    setConfirmDeleteId(null);
  };

  const saveEditing = (id: string) => {
    if (!editPositive.trim() || !editNegative.trim()) return;
    onUpdateConstruct(id, {
      positiveTrait: editPositive,
      negativeTrait: editNegative,
      area: editArea,
      description: editDescription,
      color: editColor,
    });
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportJson(String(reader.result ?? ''));
      setImportFeedback(
        result.ok
          ? 'Copia de seguridad importada correctamente.'
          : result.error ?? 'Error al importar.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Constructos Personales Bipolares
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 max-w-2xl">
            En la psicología constructivista, cada dimensión personal se define por un rasgo deseado (polo izquierdo) y su contraste opuesto o antónimo (polo derecho).
          </p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums shrink-0">
          {activeConstructs.length} activos · {archivedConstructs.length} archivados
        </div>
      </div>

      {/* Create New Construct Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Añadir nuevo par de rasgos
        </h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label htmlFor="new-positive" className="block text-xs font-medium text-teal-900 mb-1.5">
                Rasgo positivo deseado (izquierda)
              </label>
              <input
                id="new-positive"
                type="text"
                required
                value={positiveTrait}
                onChange={(e) => setPositiveTrait(e.target.value)}
                placeholder="Ej. Sereno y centrado"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="new-negative" className="block text-xs font-medium text-slate-700 mb-1.5">
                Antónimo / polo opuesto (derecha)
              </label>
              <input
                id="new-negative"
                type="text"
                required
                value={negativeTrait}
                onChange={(e) => setNegativeTrait(e.target.value)}
                placeholder="Ej. Reactivo y ansioso"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="new-area" className="block text-xs font-medium text-slate-700 mb-1.5">
                Área o dimensión
              </label>
              <select
                id="new-area"
                value={area}
                onChange={(e) => setArea(e.target.value as ConstructArea)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              >
                {CONSTRUCT_AREAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label htmlFor="new-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
                Definición conductual u observable (opcional)
              </label>
              <input
                id="new-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Respirar antes de contestar cuando siento presión externa"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>
            <button
              type="submit"
              disabled={!positiveTrait.trim() || !negativeTrait.trim()}
              className="h-10 inline-flex items-center justify-center gap-2 px-5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir constructo</span>
            </button>
          </div>
        </form>
      </section>

      {/* Active Constructs List */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
          <h2 className="text-base font-semibold text-slate-900">
            Constructos Activos ({activeConstructs.length})
          </h2>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Polo Positivo (1) ↔ Antónimo (10)
          </span>
        </div>

        {activeConstructs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No tienes constructos activos. Añade al menos un par arriba para realizar tu autoevaluación diaria.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {activeConstructs.map((c, idx) => {
              const isEditing = editingId === c.id;

              if (isEditing) {
                return (
                  <div key={c.id} className="p-5 bg-slate-50/70 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Polo positivo (izquierda)
                        </label>
                        <input
                          type="text"
                          value={editPositive}
                          onChange={(e) => setEditPositive(e.target.value)}
                          className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Antónimo (derecha)
                        </label>
                        <input
                          type="text"
                          value={editNegative}
                          onChange={(e) => setEditNegative(e.target.value)}
                          className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Área
                        </label>
                        <select
                          value={editArea}
                          onChange={(e) => setEditArea(e.target.value as ConstructArea)}
                          className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                        >
                          {CONSTRUCT_AREAS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Definición conductual opcional"
                        className="flex-1 h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <div className="flex items-center gap-1.5">
                        {CONSTRUCT_COLORS.map((col) => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setEditColor(col)}
                            aria-label={`Seleccionar color ${col}`}
                            className={`w-6 h-6 rounded-md border cursor-pointer ${
                              editColor === col ? 'ring-2 ring-offset-1 ring-slate-900 border-white' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: col }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancelar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditing(c.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Guardar cambios</span>
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={c.id}
                  className="px-4 sm:px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-sm font-semibold text-teal-950">
                        {c.positiveTrait}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ↔
                      </span>
                      <span className="text-sm font-medium text-slate-600">
                        {c.negativeTrait}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500">{c.area}</span>
                    </div>
                    {c.description && (
                      <p className="text-xs text-slate-500 mt-1 pl-4.5">{c.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-1 shrink-0 pt-1 md:pt-0 border-t border-slate-100 md:border-t-0">
                    <button
                      type="button"
                      onClick={() => onMoveConstruct(c.id, 'up')}
                      disabled={idx === 0}
                      aria-label="Subir orden"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveConstruct(c.id, 'down')}
                      disabled={idx === activeConstructs.length - 1}
                      aria-label="Bajar orden"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(c)}
                      aria-label="Editar constructo"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleArchive(c.id)}
                      title="Archivar (conserva historial en gráficas)"
                      aria-label="Archivar constructo"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                    >
                      <Archive className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>

                    {confirmDeleteId === c.id ? (
                      <div className="flex items-center gap-1.5 pl-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteConstruct(c.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        aria-label="Eliminar constructo"
                        className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 md:w-3.5 md:h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Archived Constructs */}
      {archivedConstructs.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60">
            <h2 className="text-sm font-semibold text-slate-700">
              Constructos Archivados ({archivedConstructs.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {archivedConstructs.map((c) => (
              <div
                key={c.id}
                className="px-5 py-3 flex items-center justify-between gap-4 text-sm text-slate-500"
              >
                <div>
                  <span className="font-medium text-slate-700">{c.positiveTrait}</span>
                  <span className="mx-2" aria-hidden="true">
                    ↔
                  </span>
                  <span>{c.negativeTrait}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleArchive(c.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-50 rounded-md cursor-pointer"
                >
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  <span>Reactivar</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Local Data & Backup Management */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Privacidad y Respaldo de Datos
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Todos tus constructos y registros se almacenan localmente en este navegador.
          </p>
          {importFeedback && (
            <p className="text-xs text-teal-800 font-medium mt-1.5">{importFeedback}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Importar JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[40px] px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer"
            >
              Borrar todos los datos
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetEmpty();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg cursor-pointer"
              >
                Confirmar borrado
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-2.5 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
