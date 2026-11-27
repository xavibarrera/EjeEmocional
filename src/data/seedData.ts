import { ConstructArea, DailyEntry, MoodLevel, PersonalConstruct } from '../types/constructs';

export const CONSTRUCT_COLORS: string[] = [
  '#0F766E', // Deep Teal
  '#2563EB', // Cobalt Blue
  '#7C3AED', // Muted Violet
  '#D97706', // Warm Amber
  '#0284C7', // Cerulean
  '#059669', // Emerald
  '#DC2626', // Crimson
  '#4F46E5', // Indigo
];

export const CONSTRUCT_AREAS: ConstructArea[] = [
  'Emocional',
  'Interpersonal',
  'Cognitivo',
  'Conductual',
  'Vital',
];

export const MOOD_LABELS: Record<MoodLevel, { label: string; short: string }> = {
  1: { label: 'Muy bajo', short: 'Muy bajo' },
  2: { label: 'Bajo', short: 'Bajo' },
  3: { label: 'Equilibrado', short: 'Equilibrado' },
  4: { label: 'Bueno', short: 'Bueno' },
  5: { label: 'Óptimo', short: 'Óptimo' },
};

export function toIsoDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(): string {
  return toIsoDateString(new Date());
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toIsoDateString(dt);
}

export function formatSpanishDate(isoDate: string, variant: 'full' | 'medium' | 'short' = 'medium'): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (variant === 'short') {
    return dt.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  }
  if (variant === 'full') {
    return dt.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  return dt.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Converts a 1..10 bipolar rating (1 = positive pole on left, 10 = negative pole on right)
 * into a 0..100% alignment percentage toward the positive trait.
 */
export function ratingToPositivePercent(rating: number): number {
  const clamped = Math.min(10, Math.max(1, rating));
  return Math.round(((10 - clamped) / 9) * 100);
}

export function getScoreToneClass(rating: number): string {
  if (rating <= 3) return 'text-teal-700 dark:text-teal-400';
  if (rating <= 6) return 'text-slate-600 dark:text-slate-300';
  if (rating <= 8) return 'text-amber-700 dark:text-amber-400';
  return 'text-rose-700 dark:text-rose-400';
}

export function calculateEntryAverage(
  entry: DailyEntry,
  constructs: PersonalConstruct[],
  includeArchived = false
): number | null {
  const validIds = new Set(
    constructs.filter((c) => includeArchived || !c.archived).map((c) => c.id)
  );
  const values = Object.entries(entry.ratings)
    .filter(([id, val]) => validIds.has(id) && typeof val === 'number')
    .map(([, val]) => val);

  if (values.length === 0) {
    const fallbackValues = Object.values(entry.ratings).filter((v) => typeof v === 'number');
    if (fallbackValues.length === 0) return null;
    return fallbackValues.reduce((sum, v) => sum + v, 0) / fallbackValues.length;
  }
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
