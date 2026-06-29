const STORAGE_PREFIX = 'lifetrack_';

export const STORAGE_KEYS = {
  todos: `${STORAGE_PREFIX}todos`,
  dailyLogs: `${STORAGE_PREFIX}daily_logs`,
  notes: `${STORAGE_PREFIX}notes`,
  habits: `${STORAGE_PREFIX}habits`,
  goals: `${STORAGE_PREFIX}goals`,
  events: `${STORAGE_PREFIX}events`,
  jobs: `${STORAGE_PREFIX}jobs`,
  links: `${STORAGE_PREFIX}links`,
  pomodoroSessions: `${STORAGE_PREFIX}pomodoro_sessions`,
  settings: `${STORAGE_PREFIX}settings`,
};

export function exportAllData() {
  const data = {};
  Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      try { data[key] = JSON.parse(raw); } catch { data[key] = raw; }
    }
  });
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lifetrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importAllData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
      if (data[key] !== undefined) {
        localStorage.setItem(storageKey, JSON.stringify(data[key]));
      }
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function clearAllData() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}
