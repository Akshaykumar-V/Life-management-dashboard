import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { PRIORITIES } from '../utils/constants';
import { getGreeting, formatDateShort, isToday, isOverdue, getTodayStr } from '../utils/dates';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare, Flame, CalendarDays, Timer, Target,
  FileText, ArrowRight, Plus, TrendingUp, Clock
} from 'lucide-react';

export default function Dashboard() {
  const [todos] = useLocalStorage('lifetrack_todos', []);
  const [habits] = useLocalStorage('lifetrack_habits', []);
  const [notes] = useLocalStorage('lifetrack_notes', []);
  const [goals] = useLocalStorage('lifetrack_goals', []);
  const [events] = useLocalStorage('lifetrack_events', []);
  const [sessions] = useLocalStorage('lifetrack_pomodoro_sessions', []);
  const navigate = useNavigate();
  const today = getTodayStr();

  // Stats
  const todayTasks = todos.filter(t => !t.completed && isToday(t.dueDate));
  const completedToday = todos.filter(t => t.completed && t.completedAt && isToday(t.completedAt));
  const overdueTasks = todos.filter(t => !t.completed && isOverdue(t.dueDate));
  const upcomingEvents = events
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  const recentNotes = [...notes].sort((a, b) =>
    new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  ).slice(0, 4);

  // Active habit streaks
  const habitStreaks = habits.map(h => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const ds = d.toISOString().slice(0, 10);
      if (h.completions?.includes(ds)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (ds === today) {
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return { ...h, streak };
  }).filter(h => h.streak > 0).sort((a, b) => b.streak - a.streak);

  // Today's focus time
  const todaysSessions = sessions.filter(s => s.completed && s.startedAt?.slice(0, 10) === today);
  const focusMinutes = todaysSessions.reduce((sum, s) => sum + (s.duration || 25), 0);

  // Goal progress
  const activeGoals = goals.filter(g => {
    const total = g.phases?.length || 0;
    const done = g.phases?.filter(p => p.completed)?.length || 0;
    return total > 0 && done < total;
  }).slice(0, 3);

  const statCards = [
    {
      label: "Today's Tasks",
      value: todayTasks.length,
      sub: `${completedToday.length} completed`,
      icon: CheckSquare,
      color: 'var(--color-accent)',
      bg: 'var(--color-accent-muted)',
      path: '/todos',
    },
    {
      label: 'Active Streaks',
      value: habitStreaks.length,
      sub: habitStreaks[0] ? `${habitStreaks[0].name}: ${habitStreaks[0].streak}d 🔥` : 'Start a habit!',
      icon: Flame,
      color: '#F97316',
      bg: 'rgba(249,115,22,0.1)',
      path: '/habits',
    },
    {
      label: 'Upcoming',
      value: upcomingEvents.length,
      sub: overdueTasks.length > 0 ? `${overdueTasks.length} overdue` : 'All on track',
      icon: CalendarDays,
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.1)',
      path: '/calendar',
    },
    {
      label: 'Focus Today',
      value: `${focusMinutes}m`,
      sub: `${todaysSessions.length} sessions`,
      icon: Timer,
      color: '#22C55E',
      bg: 'rgba(34,197,94,0.1)',
      path: '/pomodoro',
    },
  ];

  return (
    <div className="max-w-5xl">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          {getGreeting()} 👋
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              hover
              onClick={() => navigate(stat.path)}
              className="relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: stat.bg }}
                >
                  <Icon size={18} style={{ color: stat.color }} />
                </div>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </div>
              <div className="text-2xl font-bold mb-0.5 num-pop" style={{ color: 'var(--text-primary)' }}>
                {stat.value}
              </div>
              <div className="text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>
                {stat.label}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {stat.sub}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Today's Tasks
            </h2>
            <button
              onClick={() => navigate('/todos')}
              className="text-xs font-medium px-2 py-1 rounded-md border-0 cursor-pointer"
              style={{ background: 'transparent', color: 'var(--color-accent)' }}
            >
              View All →
            </button>
          </div>
          {todayTasks.length === 0 ? (
            <div className="text-center py-8">
              <CheckSquare size={28} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-2" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {completedToday.length > 0 ? 'All done for today! 🎉' : 'No tasks due today'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: PRIORITIES[task.priority]?.color || 'var(--text-muted)' }}
                  />
                  <span className="text-sm flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
                    {task.title}
                  </span>
                  <Badge
                    color={PRIORITIES[task.priority]?.color}
                    bg={PRIORITIES[task.priority]?.bg}
                    size="xs"
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Deadlines */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Upcoming Events
            </h2>
            <button
              onClick={() => navigate('/calendar')}
              className="text-xs font-medium px-2 py-1 rounded-md border-0 cursor-pointer"
              style={{ background: 'transparent', color: 'var(--color-accent)' }}
            >
              Calendar →
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8">
              <CalendarDays size={28} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-2" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No upcoming events</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <div
                    className="w-1 h-8 rounded-full flex-shrink-0"
                    style={{ background: event.color || 'var(--color-accent)' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                      {event.title}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {formatDateShort(event.date)}
                      {event.time && ` at ${event.time}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Active Goals */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Active Goals
            </h2>
            <button
              onClick={() => navigate('/goals')}
              className="text-xs font-medium px-2 py-1 rounded-md border-0 cursor-pointer"
              style={{ background: 'transparent', color: 'var(--color-accent)' }}
            >
              View All →
            </button>
          </div>
          {activeGoals.length === 0 ? (
            <div className="text-center py-8">
              <Target size={28} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-2" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No active goals yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeGoals.map((goal) => {
                const total = goal.phases?.length || 1;
                const done = goal.phases?.filter(p => p.completed)?.length || 0;
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {goal.title}
                      </span>
                      <span className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                        {Math.round((done / total) * 100)}%
                      </span>
                    </div>
                    <ProgressBar value={done} max={total} />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent Notes */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Recent Notes
            </h2>
            <button
              onClick={() => navigate('/notes')}
              className="text-xs font-medium px-2 py-1 rounded-md border-0 cursor-pointer"
              style={{ background: 'transparent', color: 'var(--color-accent)' }}
            >
              View All →
            </button>
          </div>
          {recentNotes.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={28} style={{ color: 'var(--text-muted)' }} className="mx-auto mb-2" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No notes yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentNotes.map((note) => (
                <div
                  key={note.id}
                  className="px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                  style={{ background: 'var(--bg-tertiary)' }}
                  onClick={() => navigate('/notes')}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                >
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {note.title || 'Untitled'}
                  </div>
                  <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                    {note.content?.slice(0, 60) || 'Empty note'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        {[
          { label: 'Add Task', icon: Plus, path: '/todos', color: 'var(--color-accent)' },
          { label: 'Start Focus', icon: Timer, path: '/pomodoro', color: '#22C55E' },
          { label: 'New Note', icon: FileText, path: '/notes', color: '#3B82F6' },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={() => navigate(action.path)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-0 cursor-pointer transition-all"
              style={{
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = action.color;
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <Icon size={16} style={{ color: action.color }} />
              {action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
