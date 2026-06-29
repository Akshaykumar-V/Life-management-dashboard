import { useState, useRef } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTheme } from '../contexts/ThemeContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { exportAllData, importAllData, clearAllData } from '../utils/storage';
import { Sun, Moon, Download, Upload, Trash2, Settings, Timer, Palette } from 'lucide-react';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useLocalStorage('lifetrack_settings', {
    pomodoroWork: 25, pomodoroBreak: 5,
  });
  const [confirmClear, setConfirmClear] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = importAllData(ev.target.result);
      if (result.success) {
        setImportStatus('success');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setImportStatus('error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClear = () => {
    clearAllData();
    window.location.reload();
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Settings</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Customize your LifeTrack experience
        </p>
      </div>

      <div className="space-y-4">
        {/* Appearance */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Palette size={18} style={{ color: 'var(--color-accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Appearance</h2>
          </div>
          <div className="flex items-center justify-between py-3 px-4 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Theme</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Currently using {theme === 'dark' ? 'dark' : 'light'} mode
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border-0 cursor-pointer text-sm font-medium"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </Card>

        {/* Pomodoro Settings */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Timer size={18} style={{ color: 'var(--color-accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Pomodoro Timer</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Focus Duration (minutes)"
              type="number"
              value={settings.pomodoroWork || 25}
              onChange={(e) => setSettings({ ...settings, pomodoroWork: parseInt(e.target.value) || 25 })}
              id="pomo-work"
            />
            <Input
              label="Break Duration (minutes)"
              type="number"
              value={settings.pomodoroBreak || 5}
              onChange={(e) => setSettings({ ...settings, pomodoroBreak: parseInt(e.target.value) || 5 })}
              id="pomo-break"
            />
          </div>
        </Card>

        {/* Data Management */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Settings size={18} style={{ color: 'var(--color-accent)' }} />
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Data Management</h2>
          </div>
          <div className="space-y-3">
            {/* Export */}
            <div className="flex items-center justify-between py-3 px-4 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Export Data</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Download all data as a JSON backup file</div>
              </div>
              <Button variant="secondary" size="sm" onClick={exportAllData}>
                <Download size={14} /> Export
              </Button>
            </div>

            {/* Import */}
            <div className="flex items-center justify-between py-3 px-4 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Import Data</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {importStatus === 'success' ? '✅ Imported! Reloading...' :
                    importStatus === 'error' ? '❌ Invalid file format' :
                      'Restore from a JSON backup file'}
                </div>
              </div>
              <div>
                <input type="file" accept=".json" ref={fileInputRef} onChange={handleImport} className="hidden" />
                <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={14} /> Import
                </Button>
              </div>
            </div>

            {/* Clear */}
            <div className="flex items-center justify-between py-3 px-4 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
              <div>
                <div className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>Clear All Data</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Permanently delete all data from this device</div>
              </div>
              <Button variant="danger" size="sm" onClick={() => setConfirmClear(true)}>
                <Trash2 size={14} /> Clear
              </Button>
            </div>
          </div>
        </Card>

        {/* About */}
        <Card>
          <div className="text-center py-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                style={{ background: 'var(--color-accent)' }}>L</div>
              <span className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>LifeTrack</span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Personal life management dashboard. All data stored locally on your device.
            </p>
            <p className="text-[10px] mt-2" style={{ color: 'var(--text-muted)' }}>
              Built with React + Vite + Tailwind CSS
            </p>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        title="Clear All Data"
        message="This will permanently delete all your tasks, notes, habits, goals, and other data. Make sure you've exported a backup first. This action cannot be undone."
      />
    </div>
  );
}
