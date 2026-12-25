import type { AppPreferences, Task, UserProfile } from '../types';
import { buildSeedTasks } from './parser';

const KEYS = {
  tasks: 'praksis_tasks_v1',
  user: 'praksis_user_v1',
  prefs: 'praksis_prefs_v1'
};

export const DEFAULT_PREFS: AppPreferences = {
  theme: 'light',
  defaultReminders: {
    hMinus1Day: true,
    hMinus3Hours: true,
    atDeadline: true,
    mode: 'Tegas'
  },
  onboardingDone: false
};

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEYS.tasks);
    if (!raw) return buildSeedTasks();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : buildSeedTasks();
  } catch {
    return buildSeedTasks();
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEYS.tasks, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.user);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    return parsed && typeof parsed.email === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile | null): void {
  try {
    if (!user) localStorage.removeItem(KEYS.user);
    else localStorage.setItem(KEYS.user, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function loadPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem(KEYS.prefs);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      defaultReminders: {
        ...DEFAULT_PREFS.defaultReminders,
        ...(parsed.defaultReminders ?? {})
      },
      onboardingDone: Boolean(parsed.onboardingDone)
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: AppPreferences): void {
  try {
    localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
