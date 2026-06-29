import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import { generateId } from '../utils/constants';
import { getTodayStr, getMonthName } from '../utils/dates';
import { Plus, Flame, Check, Trash2, Trophy, Zap } from 'lucide-react';

const HABIT_COLORS = ['#7C5CFC', '#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#F97316'];

function HeatmapCalendar({ completions = [], color = '#7C5CFC' }) {
  const weeks = [];
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 364);
  // Align to Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const completionSet = new Set(completions);
  let currentDate = new Date(startDate);

  while (currentDate <= today) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const dateStr = currentDate.toISOString().slice(0, 10);
      const isCompleted = completionSet.has(dateStr);
      const isFuture = currentDate > today;
      week.push({ date: dateStr, completed: isCompleted, future: isFuture });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weeks.push(week);
  }

  // Month labels
  const months = [];
  let lastMonth = -1;
  weeks.forEach((week, i) => {
    const d = new Date(week[0].date);
    if (d.getMonth() !== lastMonth) {
      lastMonth = d.getMonth();
      months.push({ index: i, name: getMonthName(lastMonth) });
    }
  });

  return (
    <div className="overflow-x-auto">
      {/* Month labels */}
      <div className="flex mb-1 ml-4" style={{ gap: 0 }}>
        {months.map((m, i) => {
          const nextIdx = months[i + 1]?.index || weeks.length;
          const width = (nextIdx - m.index) * 13;
          return (
            <div key={m.index} className="text-[10px]" style={{
              color: 'var(--text-muted)', width, flexShrink: 0
            }}>{m.name}</div>
          );
        })}
      </div>
      <div className="flex gap-[2px]">
        {/* Day labels */}
        <div className="flex flex-col gap-[2px] mr-1">
          {['', 'M', '', 'W', '', 'F', ''].map((d, i) => (
            <div key={i} className="text-[9px] h-[11px] flex items-center" style={{ color: 'var(--text-muted)' }}>
              {d}
            </div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[2px]">
            {week.map((day) => (
              <div
                key={day.date}
                className="heatmap-cell"
                title={`${day.date}${day.completed ? ' ✓' : ''}`}
                style={{
                  width: 11,
                  height: 11,
                  background: day.future
                    ? 'transparent'
                    : day.completed
                      ? color
                      : 'var(--bg-tertiary)',
                  opacity: day.future ? 0 : day.completed ? 1 : 0.6,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HabitTracker() {
  const [habits, setHabits] = useLocalStorage('lifetrack_habits', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', color: HABIT_COLORS[0] });
  const [expandedHabit, setExpandedHabit] = useState(null);
  const today = getTodayStr();

  const addHabit = () => {
    if (!form.name.trim()) return;
    setHabits([...habits, {
      id: generateId(), name: form.name, color: form.color,
      completions: [], createdAt: new Date().toISOString(),
    }]);
    setForm({ name: '', color: HABIT_COLORS[(habits.length + 1) % HABIT_COLORS.length] });
    setModalOpen(false);
  };

  const toggleToday = (id) => {
    setHabits(habits.map(h => {
      if (h.id !== id) return h;
      const comps = h.completions || [];
      return {
        ...h,
        completions: comps.includes(today)
          ? comps.filter(d => d !== today)
          : [...comps, today],
      };
    }));
  };

  const deleteHabit = (id) => setHabits(habits.filter(h => h.id !== id));

  const getStreak = (completions = []) => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const ds = d.toISOString().slice(0, 10);
      if (completions.includes(ds)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (ds === today) {
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const getLongestStreak = (completions = []) => {
    if (!completions.length) return 0;
    const sorted = [...completions].sort();
    let max = 1, current = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1]);
      const curr = new Date(sorted[i]);
      const diff = (curr - prev) / 86400000;
      if (diff === 1) { current++; max = Math.max(max, current); }
      else { current = 1; }
    }
    return Math.max(max, current);
  };

  // Today's check-in summary
  const todayCompleted = habits.filter(h => h.completions?.includes(today)).length;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Habit Tracker</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {todayCompleted}/{habits.length} completed today
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} size="sm"><Plus size={16} /> New Habit</Button>
      </div>

      {habits.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No habits yet"
          description="Start tracking daily habits to build consistency and streaks."
          action={<Button size="sm" onClick={() => setModalOpen(true)}><Plus size={14} /> Add Habit</Button>}
        />
      ) : (
        <>
          {/* Today's Check-in */}
          <Card className="mb-6">
            <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              Today's Check-in
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {habits.map(habit => {
                const done = habit.completions?.includes(today);
                const streak = getStreak(habit.completions);
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleToday(habit.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg border-0 cursor-pointer text-left transition-all"
                    style={{
                      background: done ? `${habit.color}15` : 'var(--bg-tertiary)',
                      border: done ? `1px solid ${habit.color}40` : '1px solid transparent',
                    }}
                  >
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${done ? 'checkbox-pop' : ''}`}
                      style={{
                        background: done ? habit.color : 'var(--bg-hover)',
                        border: done ? 'none' : '2px solid var(--border-hover)',
                      }}
                    >
                      {done && <Check size={14} color="white" strokeWidth={3} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {habit.name}
                      </span>
                    </div>
                    {streak > 0 && (
                      <span className="text-xs font-medium flex items-center gap-1 streak-fire"
                        style={{ color: '#F97316' }}>
                        🔥 {streak}d
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Habit details with heatmaps */}
          <div className="space-y-4">
            {habits.map(habit => {
              const streak = getStreak(habit.completions);
              const longest = getLongestStreak(habit.completions);
              const total = habit.completions?.length || 0;
              const isExpanded = expandedHabit === habit.id;

              return (
                <Card key={habit.id}>
                  <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => setExpandedHabit(isExpanded ? null : habit.id)}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ background: habit.color }} />
                    <span className="text-sm font-semibold flex-1" style={{ color: 'var(--text-primary)' }}>
                      {habit.name}
                    </span>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{streak}</div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Current</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{longest}</div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Best</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{total}</div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Total</div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteHabit(habit.id); }}
                        className="p-1 rounded border-0 cursor-pointer"
                        style={{ background: 'transparent', color: 'var(--text-muted)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                      <HeatmapCalendar completions={habit.completions} color={habit.color} />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Add Habit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Habit" maxWidth="400px">
        <div className="space-y-4">
          <Input
            label="Habit Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Exercise, Read, Meditate"
            id="habit-name"
            onKeyDown={(e) => e.key === 'Enter' && addHabit()}
          />
          <div>
            <label className="text-xs font-medium block mb-2" style={{ color: 'var(--text-secondary)' }}>Color</label>
            <div className="flex gap-2 flex-wrap">
              {HABIT_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className="w-7 h-7 rounded-lg border-2 cursor-pointer transition-transform"
                  style={{
                    background: c,
                    borderColor: form.color === c ? 'var(--text-primary)' : 'transparent',
                    transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={addHabit}>Add Habit</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
