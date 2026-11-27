import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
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
}

export function ConstructsManagerView({
  activeConstructs,
  archivedConstructs,
  onAddConstruct,
  onUpdateConstruct,
  onToggleArchive,
  onDeleteConstruct,
  onMoveConstruct,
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Constructos Personales Bipolares
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            En la psicología constructivista, cada dimensión personal se define por un rasgo deseado (polo izquierdo) y su contraste opuesto o antónimo (polo derecho).
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          {activeConstructs.length} activos · {archivedConstructs.length} archivados
        </div>
      </div>

      {/* Create New Construct Form */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
          Añadir nuevo par de rasgos
        </h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label htmlFor="new-positive" className="block text-xs font-medium text-teal-900 dark:text-teal-300 mb-1.5">
                Rasgo positivo deseado (izquierda)
              </label>
              <input
                id="new-positive"
                type="text"
                required
                value={positiveTrait}
                onChange={(e) => setPositiveTrait(e.target.value)}
                placeholder="Ej. Sereno y centrado"
                className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="new-negative" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Antónimo / polo opuesto (derecha)
              </label>
              <input
                id="new-negative"
                type="text"
                required
                value={negativeTrait}
                onChange={(e) => setNegativeTrait(e.target.value)}
                placeholder="Ej. Reactivo y ansioso"
                className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="new-area" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Área o dimensión
              </label>
              <select
                id="new-area"
                value={area}
                onChange={(e) => setArea(e.target.value as ConstructArea)}
                className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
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
              <label htmlFor="new-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Definición conductual u observable (opcional)
              </label>
              <input
                id="new-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Respirar antes de contestar cuando siento presión externa"
                className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
              />
            </div>
            <button
              type="submit"
              disabled={!positiveTrait.trim() || !negativeTrait.trim()}
              className="h-11 sm:h-10 inline-flex items-center justify-center gap-2 px-5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir constructo</span>
            </button>
          </div>
        </form>
      </section>

      {/* Active Constructs List */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/50">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Constructos Activos ({activeConstructs.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            Polo Positivo (1) ↔ Antónimo (10)
          </span>
        </div>

        {activeConstructs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No tienes constructos activos. Añade al menos un par arriba para realizar tu autoevaluación diaria.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {activeConstructs.map((c, idx) => {
              const isEditing = editingId === c.id;

              if (isEditing) {
                return (
                  <div key={c.id} className="p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Polo positivo (izquierda)
                        </label>
                        <input
                          type="text"
                          value={editPositive}
                          onChange={(e) => setEditPositive(e.target.value)}
                          className="w-full h-10 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Antónimo (derecha)
                        </label>
                        <input
                          type="text"
                          value={editNegative}
                          onChange={(e) => setEditNegative(e.target.value)}
                          className="w-full h-10 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Área
                        </label>
                        <select
                          value={editArea}
                          onChange={(e) => setEditArea(e.target.value as ConstructArea)}
                          className="w-full h-10 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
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
                        className="flex-1 h-10 sm:h-9 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                      <div className="flex items-center gap-1.5">
                        {CONSTRUCT_COLORS.map((col) => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setEditColor(col)}
                            aria-label={`Seleccionar color ${col}`}
                            className={`w-6 h-6 rounded-md border cursor-pointer ${
                              editColor === col
                                ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-slate-100 border-white'
                                : 'border-transparent'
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
                        className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancelar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditing(c.id)}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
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
                  className="px-4 sm:px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="text-sm font-semibold text-teal-950 dark:text-teal-200">
                        {c.positiveTrait}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500" aria-hidden="true">
                        ↔
                      </span>
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {c.negativeTrait}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{c.area}</span>
                    </div>
                    {c.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 pl-4.5">
                        {c.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-1 shrink-0 pt-1 md:pt-0 border-t border-slate-100 dark:border-slate-800 md:border-t-0">
                    <button
                      type="button"
                      onClick={() => onMoveConstruct(c.id, 'up')}
                      disabled={idx === 0}
                      aria-label="Subir orden"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveConstruct(c.id, 'down')}
                      disabled={idx === activeConstructs.length - 1}
                      aria-label="Bajar orden"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(c)}
                      aria-label="Editar constructo"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleArchive(c.id)}
                      title="Archivar (conserva historial en gráficas)"
                      aria-label="Archivar constructo"
                      className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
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
                          className="min-h-[38px] px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        aria-label="Eliminar constructo"
                        className="h-10 w-10 md:h-8 md:w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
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
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Constructos Archivados ({archivedConstructs.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {archivedConstructs.map((c) => (
              <div
                key={c.id}
                className="px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400"
              >
                <div>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {c.positiveTrait}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ↔
                  </span>
                  <span>{c.negativeTrait}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleArchive(c.id)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-md cursor-pointer"
                >
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  <span>Reactivar</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
