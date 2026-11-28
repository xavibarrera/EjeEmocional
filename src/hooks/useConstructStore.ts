import { useCallback, useEffect, useState } from 'react';
import { CONSTRUCT_COLORS, getTodayIso } from '../data/seedData';
import { ConstructArea, DailyEntry, MoodLevel, PersonalConstruct } from '../types/constructs';

const STORAGE_KEY = 'eje-personal-constructivist-v1';

interface StoredPayload {
  constructs: PersonalConstruct[];
  entries: DailyEntry[];
}

function loadInitialState(): StoredPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPayload> & { isSampleData?: boolean };
      if (parsed.isSampleData) {
        // Purge legacy sample/mock data if present from an earlier version
        localStorage.removeItem(STORAGE_KEY);
        return { constructs: [], entries: [] };
      }
      if (Array.isArray(parsed.constructs) && Array.isArray(parsed.entries)) {
        return {
          constructs: parsed.constructs,
          entries: parsed.entries,
        };
      }
    }
  } catch {
    // Fallback to empty state if storage is unavailable or corrupted
  }
  return {
    constructs: [],
    entries: [],
  };
}

export function useConstructStore() {
  const [state, setState] = useState<StoredPayload>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors silently
    }
  }, [state]);

  const activeConstructs = [...state.constructs]
    .filter((c) => !c.archived)
    .sort((a, b) => a.order - b.order);

  const archivedConstructs = [...state.constructs]
    .filter((c) => c.archived)
    .sort((a, b) => a.order - b.order);

  const sortedEntries = [...state.entries].sort((a, b) => a.date.localeCompare(b.date));

  const saveEntry = useCallback(
    (payload: {
      date: string;
      ratings: Record<string, number>;
      mood: MoodLevel;
      trigger: string;
      notes?: string;
    }) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const existingIndex = prev.entries.findIndex((e) => e.date === payload.date);
        const existingNotes = existingIndex >= 0 ? prev.entries[existingIndex].notes : '';
        const updatedEntry: DailyEntry = {
          id: existingIndex >= 0 ? prev.entries[existingIndex].id : `entry-${payload.date}`,
          date: payload.date,
          ratings: { ...payload.ratings },
          mood: payload.mood,
          trigger: payload.trigger.trim(),
          notes: payload.notes !== undefined ? payload.notes.trim() : existingNotes,
          updatedAt: nowIso,
        };
        const nextEntries =
          existingIndex >= 0
            ? prev.entries.map((e, idx) => (idx === existingIndex ? updatedEntry : e))
            : [...prev.entries, updatedEntry];

        return {
          ...prev,
          entries: nextEntries,
        };
      });
    },
    []
  );

  const deleteEntry = useCallback((date: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.date !== date),
    }));
  }, []);

  const addConstruct = useCallback(
    (payload: {
      positiveTrait: string;
      negativeTrait: string;
      area: ConstructArea;
      description?: string;
      color?: string;
    }) => {
      setState((prev) => {
        const maxOrder = prev.constructs.reduce((max, c) => Math.max(max, c.order), -1);
        const color =
          payload.color || CONSTRUCT_COLORS[prev.constructs.length % CONSTRUCT_COLORS.length];
        const newConstruct: PersonalConstruct = {
          id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          positiveTrait: payload.positiveTrait.trim(),
          negativeTrait: payload.negativeTrait.trim(),
          area: payload.area,
          description: payload.description?.trim() || undefined,
          color,
          archived: false,
          order: maxOrder + 1,
          createdAt: getTodayIso(),
        };
        return {
          ...prev,
          constructs: [...prev.constructs, newConstruct],
        };
      });
    },
    []
  );

  const updateConstruct = useCallback(
    (
      id: string,
      updates: Partial<
        Pick<PersonalConstruct, 'positiveTrait' | 'negativeTrait' | 'area' | 'description' | 'color'>
      >
    ) => {
      setState((prev) => ({
        ...prev,
        constructs: prev.constructs.map((c) =>
          c.id === id
            ? {
                ...c,
                ...updates,
                positiveTrait:
                  updates.positiveTrait !== undefined ? updates.positiveTrait.trim() : c.positiveTrait,
                negativeTrait:
                  updates.negativeTrait !== undefined ? updates.negativeTrait.trim() : c.negativeTrait,
                description:
                  updates.description !== undefined
                    ? updates.description.trim() || undefined
                    : c.description,
              }
            : c
        ),
      }));
    },
    []
  );

  const toggleArchiveConstruct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      constructs: prev.constructs.map((c) => (c.id === id ? { ...c, archived: !c.archived } : c)),
    }));
  }, []);

  const deleteConstruct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      constructs: prev.constructs.filter((c) => c.id !== id),
      entries: prev.entries.map((entry) => {
        const nextRatings = { ...entry.ratings };
        delete nextRatings[id];
        return { ...entry, ratings: nextRatings };
      }),
    }));
  }, []);

  const moveConstruct = useCallback((id: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const active = [...prev.constructs]
        .filter((c) => !c.archived)
        .sort((a, b) => a.order - b.order);
      const index = active.findIndex((c) => c.id === id);
      if (index < 0) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= active.length) return prev;

      const reordered = [...active];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      const orderMap = new Map<string, number>();
      reordered.forEach((c, idx) => orderMap.set(c.id, idx));

      return {
        ...prev,
        constructs: prev.constructs.map((c) =>
          orderMap.has(c.id) ? { ...c, order: orderMap.get(c.id)! } : c
        ),
      };
    });
  }, []);

  const resetEverythingEmpty = useCallback(() => {
    setState({
      constructs: [],
      entries: [],
    });
  }, []);

  const exportJsonBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eje-personal-respaldo-${getTodayIso()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state]);

  const importJsonBackup = useCallback((rawText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawText) as Partial<StoredPayload>;
      if (!Array.isArray(parsed.constructs) || !Array.isArray(parsed.entries)) {
        return { ok: false, error: 'El archivo no tiene el formato válido de Eje Personal.' };
      }
      setState({
        constructs: parsed.constructs,
        entries: parsed.entries,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'No se pudo leer el archivo JSON.' };
    }
  }, []);

  return {
    constructs: state.constructs,
    activeConstructs,
    archivedConstructs,
    entries: sortedEntries,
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
  };
}
