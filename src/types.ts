export type TaskCategory = 'Kuliah' | 'Pribadi' | 'Konten';
export type TaskPriority = 'Mendesak' | 'Bisa Ditunda';
export type AlarmMode = 'Biasa' | 'Tegas';
export type ThemeMode = 'light' | 'dark';

export interface ReminderSettings {
  hMinus1Day: boolean;
  hMinus3Hours: boolean;
  atDeadline: boolean;
  mode: AlarmMode;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  category: TaskCategory;
  priority: TaskPriority;
  reminders: ReminderSettings;
  notes: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  source?: 'Manual' | 'Ketik 1 Baris' | 'Tempel WA' | 'Screenshot';
}

export interface UserProfile {
  name: string;
  email: string;
}

export interface AppPreferences {
  theme: ThemeMode;
  defaultReminders: ReminderSettings;
  onboardingDone: boolean;
}

export type AppScreen =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'loading-auth'
  | 'home'
  | 'search'
  | 'detail'
  | 'settings'
  | 'widget';

export type QuickAddMode = 'line' | 'wa' | 'screenshot';
