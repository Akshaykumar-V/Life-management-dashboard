import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import { DEFAULT_CATEGORIES, generateId } from '../utils/constants';
import { getTodayStr } from '../utils/dates';
import { Play, Pause, RotateCcw, Timer, Coffee, Zap, Volume2, VolumeX } from 'lucide-react';

const MODES = {
  work: { label: 'Focus', duration: 25, color: 'var(--color-accent)', icon: Zap },
  shortBreak: { label: 'Short Break', duration: 5, color: '#22C55E', icon: Coffee },
  longBreak: { label: 'Long Break', duration: 15, color: '#3B82F6', icon: Coffee },
};

export default function Pomodoro() {
  const [sessions, setSessions] = useLocalStorage('lifetrack_pomodoro_sessions', []);
  const [settings] = useLocalStorage('lifetrack_settings', {});
  const [mode, setMode] = useState('work');
  const [timeLeft, setTimeLeft] = useState((settings.pomodoroWork || 25) * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [category, setCategory] = useState('Work');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  const modeConfig = MODES[mode];
  const totalSeconds = mode === 'work'
    ? (settings.pomodoroWork || 25) * 60
    : mode === 'shortBreak'
      ? (settings.pomodoroBreak || 5) * 60
      : 15 * 60;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - timeLeft / totalSeconds;
  const circumference = 2 * Math.PI * 140;
  const dashOffset = circumference * (1 - progress);

  const playSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gain.gain.value = 0.3;
      oscillator.start();
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      oscillator.stop(ctx.currentTime + 0.5);
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 1000;
        osc2.type = 'sine';
        gain2.gain.value = 0.3;
        osc2.start();
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc2.stop(ctx.currentTime + 0.6);
      }, 300);
    } catch (e) {
      // Audio not available
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            playSound();

            if (mode === 'work') {
              // Log session
              setSessions(prevSessions => [...(prevSessions || []), {
                id: generateId(),
                startedAt: new Date().toISOString(),
                duration: settings.pomodoroWork || 25,
                completed: true,
                category,
              }]);
              setSessionCount(c => c + 1);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, mode, category, settings.pomodoroWork, playSound, setSessions]);

  useEffect(() => {
    if (isRunning) {
      const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      document.title = `${timeStr} - ${modeConfig.label} | LifeTrack`;
    } else {
      document.title = 'LifeTrack — Personal Dashboard';
    }
    return () => {
      document.title = 'LifeTrack — Personal Dashboard';
    };
  }, [timeLeft, isRunning, modeConfig]);

  const switchMode = (newMode) => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    setMode(newMode);
    const d = newMode === 'work' ? (settings.pomodoroWork || 25)
      : newMode === 'shortBreak' ? (settings.pomodoroBreak || 5)
        : 15;
    setTimeLeft(d * 60);
  };

  const toggleRun = () => setIsRunning(!isRunning);

  const reset = () => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    setTimeLeft(totalSeconds);
  };

  // Today's stats
  const today = getTodayStr();
  const todaySessions = sessions.filter(s => s.completed && s.startedAt?.slice(0, 10) === today);
  const todayMinutes = todaySessions.reduce((s, sess) => s + (sess.duration || 25), 0);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Focus Timer</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Stay focused, work in intervals
        </p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-1 p-1 rounded-lg mb-8 max-w-sm mx-auto" style={{ background: 'var(--bg-tertiary)' }}>
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            className="flex items-center gap-1.5 flex-1 px-3 py-2 rounded-md text-xs font-medium border-0 cursor-pointer transition-all"
            style={{
              background: mode === key ? 'var(--bg-secondary)' : 'transparent',
              color: mode === key ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: mode === key ? 'var(--shadow-card)' : 'none',
            }}
          >
            <m.icon size={12} />
            {m.label}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex justify-center mb-8">
        <div className="relative w-[320px] h-[320px]">
          <svg width="320" height="320" viewBox="0 0 320 320" className="timer-circle">
            {/* Background circle */}
            <circle cx="160" cy="160" r="140" fill="none"
              className="timer-circle-bg" strokeWidth="6" />
            {/* Progress circle */}
            <circle cx="160" cy="160" r="140" fill="none"
              className="timer-circle-progress"
              strokeWidth="6"
              style={{
                stroke: modeConfig.color,
                strokeDasharray: circumference,
                strokeDashoffset: dashOffset,
              }}
            />
          </svg>
          {/* Time display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-6xl font-bold tracking-tight" style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <div className="text-sm font-medium mt-2" style={{ color: modeConfig.color }}>
              {modeConfig.label}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-8">
        <button onClick={reset}
          className="w-12 h-12 rounded-full flex items-center justify-center border-0 cursor-pointer transition-all"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
        >
          <RotateCcw size={18} />
        </button>
        <button onClick={toggleRun}
          className="w-16 h-16 rounded-full flex items-center justify-center border-0 cursor-pointer transition-all"
          style={{
            background: modeConfig.color,
            color: 'white',
            boxShadow: `0 4px 20px ${modeConfig.color}40`,
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          {isRunning ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" style={{ marginLeft: 2 }} />}
        </button>
        <button onClick={() => setSoundEnabled(!soundEnabled)}
          className="w-12 h-12 rounded-full flex items-center justify-center border-0 cursor-pointer transition-all"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {/* Category for work mode */}
      {mode === 'work' && (
        <div className="flex justify-center mb-6">
          <Select
            label="Category (for analytics)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={DEFAULT_CATEGORIES}
            className="w-48"
            id="pomodoro-category"
          />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card style={{ padding: '16px', textAlign: 'center' }}>
          <div className="text-2xl font-bold num-pop" style={{ color: 'var(--color-accent)' }}>{sessionCount}</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>This Session</div>
        </Card>
        <Card style={{ padding: '16px', textAlign: 'center' }}>
          <div className="text-2xl font-bold num-pop" style={{ color: 'var(--text-primary)' }}>{todaySessions.length}</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Today</div>
        </Card>
        <Card style={{ padding: '16px', textAlign: 'center' }}>
          <div className="text-2xl font-bold num-pop" style={{ color: 'var(--color-accent)' }}>{todayMinutes}m</div>
          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Focus Time</div>
        </Card>
      </div>
    </div>
  );
}
