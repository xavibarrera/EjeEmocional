export type ConstructArea =
  | 'Emocional'
  | 'Interpersonal'
  | 'Cognitivo'
  | 'Conductual'
  | 'Vital';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export interface PersonalConstruct {
  id: string;
  positiveTrait: string;
  negativeTrait: string;
  area: ConstructArea;
  description?: string;
  color: string;
  archived: boolean;
  order: number;
  createdAt: string;
}

export interface DailyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  ratings: Record<string, number>; // constructId -> 1 (positive pole, left) to 10 (negative pole, right)
  mood: MoodLevel;
  trigger: string;
  notes: string;
  updatedAt: string;
}

export type AppView = 'assessment' | 'evolution' | 'constructs' | 'history' | 'settings';

export type ThemePreference = 'light' | 'dark' | 'system';

export type TimeRangeFilter = '7d' | '14d' | '30d' | 'all';

export interface PdfExportOptions {
  patientLabel: string;
  psychologistName: string;
  range: TimeRangeFilter | 'custom';
  customStartDate?: string;
  customEndDate?: string;
  includeConstructSummary: boolean;
  includeEvolutionChart: boolean;
  includeDailyNotes: boolean;
}
