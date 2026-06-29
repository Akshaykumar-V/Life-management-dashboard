import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import { DEFAULT_CATEGORIES, CHART_COLORS, generateId } from '../utils/constants';
import { getTodayStr, formatDateShort, getDayName, getLast7Days, getLast30Days } from '../utils/dates';
import { Plus, Trash2, BarChart3, TrendingUp, Clock, Zap } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{
      background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-card)',
    }}>
      <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function TaskTracker() {
  const [logs, setLogs] = useLocalStorage('lifetrack_daily_logs', []);
  const [sessions] = useLocalStorage('lifetrack_pomodoro_sessions', []);
  const [taskName, setTaskName] = useState('');
  const [taskCategory, setTaskCategory] = useState('Work');
  const [taskTime, setTaskTime] = useState('30');
  const today = getTodayStr();

  const todayLog = logs.find(l => l.date === today);
  
  // Combine logged tasks and completed pomodoro sessions for comprehensive tracking
  const mergedLogs = useMemo(() => {
    // Start with a map of dates from logs
    const dateMap = {};
    logs.forEach(l => {
      dateMap[l.date] = {
        date: l.date,
        tasks: [...(l.tasks || [])],
        totalMinutes: l.totalMinutes || 0
      };
    });

    // Merge completed pomodoro sessions
    sessions.forEach(s => {
      if (s.completed && s.startedAt) {
        const dateStr = s.startedAt.slice(0, 10);
        const pomoTask = {
          name: `Pomodoro Focus Session (${s.category || 'Focus'})`,
          category: s.category || 'Work',
          timeSpent: s.duration || 25,
          isPomo: true
        };

        if (dateMap[dateStr]) {
          dateMap[dateStr].tasks.push(pomoTask);
          dateMap[dateStr].totalMinutes += pomoTask.timeSpent;
        } else {
          dateMap[dateStr] = {
            date: dateStr,
            tasks: [pomoTask],
            totalMinutes: pomoTask.timeSpent
          };
        }
      }
    });

    return Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [logs, sessions]);

  const todayTasks = useMemo(() => {
    const combined = [...(todayLog?.tasks || [])];
    sessions.forEach(s => {
      if (s.completed && s.startedAt && s.startedAt.slice(0, 10) === today) {
        combined.push({
          name: `Pomodoro Focus Session (${s.category || 'Focus'})`,
          category: s.category || 'Work',
          timeSpent: s.duration || 25,
          isPomo: true
        });
      }
    });
    return combined;
  }, [todayLog, sessions, today]);

  const addTask = () => {
    if (!taskName.trim()) return;
    const task = { name: taskName, category: taskCategory, timeSpent: parseInt(taskTime) || 0 };
    if (todayLog) {
      setLogs(logs.map(l => l.date === today ? {
        ...l,
        tasks: [...l.tasks, task],
        totalMinutes: l.totalMinutes + task.timeSpent,
      } : l));
    } else {
      setLogs([...logs, {
        id: generateId(), date: today, tasks: [task], totalMinutes: task.timeSpent,
      }]);
    }
    setTaskName('');
    setTaskTime('30');
  };

  const removeTask = (idx) => {
    // If it's a pomodoro session, we guide them to clear it from settings or keep it as immutable focus log
    if (todayTasks[idx]?.isPomo) return;
    if (!todayLog) return;
    
    // Find index in the raw dailyLog tasks list (filtering out pomodoro tasks)
    const rawTaskName = todayTasks[idx].name;
    const rawTaskCategory = todayTasks[idx].category;
    const rawTaskIndex = todayLog.tasks.findIndex(t => t.name === rawTaskName && t.category === rawTaskCategory);
    
    if (rawTaskIndex !== -1) {
      const newTasks = todayLog.tasks.filter((_, i) => i !== rawTaskIndex);
      setLogs(logs.map(l => l.date === today ? {
        ...l, tasks: newTasks,
        totalMinutes: newTasks.reduce((s, t) => s + t.timeSpent, 0),
      } : l));
    }
  };

  // Analytics data using merged logs
  const last7 = getLast7Days();
  const weeklyData = last7.map(d => {
    const log = mergedLogs.find(l => l.date === d);
    return {
      day: getDayName(d),
      tasks: log?.tasks?.length || 0,
      minutes: log?.totalMinutes || 0,
    };
  });

  const categoryData = useMemo(() => {
    const catMap = {};
    mergedLogs.forEach(l => {
      l.tasks?.forEach(t => {
        catMap[t.category] = (catMap[t.category] || 0) + t.timeSpent;
      });
    });
    return Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [mergedLogs]);

  const trendData = useMemo(() => {
    const last30 = getLast30Days();
    return last30.map(d => {
      const log = mergedLogs.find(l => l.date === d);
      return { date: d.slice(5), tasks: log?.tasks?.length || 0 };
    });
  }, [mergedLogs]);

  // Streak
  const streak = useMemo(() => {
    let count = 0;
    const d = new Date();
    while (true) {
      const ds = d.toISOString().slice(0, 10);
      const hasLog = mergedLogs.find(l => l.date === ds && l.tasks?.length > 0);
      if (hasLog) {
        count++;
        d.setDate(d.getDate() - 1);
      } else if (ds === today) {
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return count;
  }, [mergedLogs, today]);

  const totalTasks = mergedLogs.reduce((s, l) => s + (l.tasks?.length || 0), 0);
  const totalMinutes = mergedLogs.reduce((s, l) => s + (l.totalMinutes || 0), 0);

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Daily Task Tracker</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Log tasks and track your productivity
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Current Streak', value: `${streak}d`, icon: Zap, color: '#F97316' },
          { label: 'Today', value: `${todayTasks.length} tasks`, icon: BarChart3, color: 'var(--color-accent)' },
          { label: 'Total Tasks', value: totalTasks, icon: TrendingUp, color: '#22C55E' },
          { label: 'Total Focus', value: `${Math.round(totalMinutes / 60)}h`, icon: Clock, color: '#3B82F6' },
        ].map(s => (
          <Card key={s.label} style={{ padding: '16px' }}>
            <s.icon size={16} style={{ color: s.color }} className="mb-2" />
            <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{s.value}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Log form */}
      <Card className="mb-6">
        <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Log a Task</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <Input
            label="Task Name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="What did you work on?"
            className="flex-1 min-w-[180px]"
            id="tracker-name"
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
          />
          <Select
            label="Category"
            value={taskCategory}
            onChange={(e) => setTaskCategory(e.target.value)}
            options={DEFAULT_CATEGORIES}
            className="w-32"
            id="tracker-cat"
          />
          <Input
            label="Minutes"
            type="number"
            value={taskTime}
            onChange={(e) => setTaskTime(e.target.value)}
            className="w-24"
            id="tracker-time"
          />
          <Button onClick={addTask} size="md"><Plus size={16} /> Add</Button>
        </div>

        {/* Today's logged tasks */}
        {todayTasks.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Today's Log</div>
            {todayTasks.map((task, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-3 py-2 rounded-lg group"
                style={{ background: 'var(--bg-tertiary)' }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[DEFAULT_CATEGORIES.indexOf(task.category) % CHART_COLORS.length] }} />
                <span className="text-sm flex-1" style={{ color: 'var(--text-primary)' }}>{task.name}</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{task.category}</span>
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{task.timeSpent}m</span>
                <button
                  onClick={() => removeTask(i)}
                  className="p-1 rounded border-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'transparent', color: 'var(--text-muted)' }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Charts */}
      {logs.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Bar Chart */}
          <Card>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              This Week — Tasks Completed
            </h3>
            <div className="chart-enter" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} barSize={24}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="tasks" fill="var(--color-accent)" radius={[4, 4, 0, 0]} name="Tasks" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Category Pie Chart */}
          <Card>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              Time by Category
            </h3>
            {categoryData.length > 0 ? (
              <div className="chart-enter flex items-center gap-4" style={{ height: 220 }}>
                <ResponsiveContainer width="55%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                      paddingAngle={3} dataKey="value" animationDuration={600}>
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {categoryData.slice(0, 5).map((cat, i) => (
                    <div key={cat.name} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{cat.name}</span>
                      <span className="ml-auto font-medium" style={{ color: 'var(--text-primary)' }}>{cat.value}m</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>No data yet</p>
            )}
          </Card>

          {/* 30-day Trend Line */}
          <Card className="lg:col-span-2">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              30-Day Trend
            </h3>
            <div className="chart-enter" style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} interval={4} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="tasks" stroke="var(--color-accent)" strokeWidth={2} dot={false} name="Tasks" animationDuration={800} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          description="Log your first task above to start seeing analytics."
        />
      )}
    </div>
  );
}
