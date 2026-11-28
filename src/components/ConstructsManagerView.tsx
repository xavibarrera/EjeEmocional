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
import React, { useEffect, useState } from 'react';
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
    color?: string;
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formPositive, setFormPositive] = useState('');
  const [formNegative, setFormNegative] = useState('');
  const [formArea, setFormArea] = useState<ConstructArea>('Emocional');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState(CONSTRUCT_COLORS[0]);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setEditingId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const openCreateModal = () => {
    const totalCount = activeConstructs.length + archivedConstructs.length;
    setEditingId(null);
    setFormPositive('');
    setFormNegative('');
    setFormArea('Emocional');
    setFormDescription('');
    setFormColor(CONSTRUCT_COLORS[totalCount % CONSTRUCT_COLORS.length]);
    setIsModalOpen(true);
  };

  const openEditModal = (c: PersonalConstruct) => {
    setEditingId(c.id);
    setFormPositive(c.positiveTrait);
    setFormNegative(c.negativeTrait);
    setFormArea(c.area);
    setFormDescription(c.description ?? '');
    setFormColor(c.color);
    setConfirmDeleteId(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPositive.trim() || !formNegative.trim()) return;

    if (editingId) {
      onUpdateConstruct(editingId, {
        positiveTrait: formPositive,
        negativeTrait: formNegative,
        area: formArea,
        description: formDescription,
        color: formColor,
      });
    } else {
      onAddConstruct({
        positiveTrait: formPositive,
        negativeTrait: formNegative,
        area: formArea,
        description: formDescription,
        color: formColor,
      });
    }
    closeModal();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Constructos Personales
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            En la psicología constructivista, cada dimensión personal se define por un rasgo deseado y su contraste opuesto o antónimo.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={openCreateModal}
            className="min-h-[42px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Añadir constructo</span>
          </button>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums ml-auto">
            {activeConstructs.length} {activeConstructs.length === 1 ? 'activo' : 'activos'} ·{' '}
            {archivedConstructs.length} {archivedConstructs.length === 1 ? 'archivado' : 'archivados'}
          </div>
        </div>
      </div>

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
            No tienes constructos activos. Pulsa «Añadir constructo» para crear tu primer par de rasgos.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {activeConstructs.map((c, idx) => (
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
                    onClick={() => openEditModal(c)}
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
            ))}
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

      {/* Shared Create / Edit Construct Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="construct-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-xl shadow-lg max-h-[90vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <span className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" aria-hidden="true" />
            </div>

            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2
                  id="construct-modal-title"
                  className="text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  {editingId ? 'Editar constructo' : 'Añadir constructo'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Define el rasgo positivo deseado y su contraste opuesto.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar ventana"
                className="h-10 w-10 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="modal-positive"
                    className="block text-xs font-medium text-teal-900 dark:text-teal-300 mb-1.5"
                  >
                    Rasgo positivo deseado
                  </label>
                  <input
                    id="modal-positive"
                    type="text"
                    required
                    autoFocus
                    value={formPositive}
                    onChange={(e) => setFormPositive(e.target.value)}
                    placeholder="Ej. Sereno y centrado"
                    className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-negative"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Antónimo / polo opuesto
                  </label>
                  <input
                    id="modal-negative"
                    type="text"
                    required
                    value={formNegative}
                    onChange={(e) => setFormNegative(e.target.value)}
                    placeholder="Ej. Reactivo y ansioso"
                    className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-area"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Área o dimensión
                </label>
                <select
                  id="modal-area"
                  value={formArea}
                  onChange={(e) => setFormArea(e.target.value as ConstructArea)}
                  className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                >
                  {CONSTRUCT_AREAS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-desc"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Definición conductual u observable (opcional)
                </label>
                <input
                  id="modal-desc"
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ej. Respirar antes de contestar cuando siento presión externa"
                  className="w-full h-11 sm:h-10 px-3 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Color identificativo en gráficas
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {CONSTRUCT_COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setFormColor(col)}
                      aria-label={`Seleccionar color ${col}`}
                      aria-pressed={formColor === col}
                      className={`w-8 h-8 sm:w-7 sm:h-7 rounded-md border cursor-pointer transition-transform ${
                        formColor === col
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-slate-100 dark:ring-offset-slate-900 border-white scale-105'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[42px] sm:min-h-[38px] px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!formPositive.trim() || !formNegative.trim()}
                  className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {editingId ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Guardar cambios</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Añadir constructo</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
