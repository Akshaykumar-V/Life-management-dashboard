import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input, { Textarea } from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import { EVENT_TYPES, generateId } from '../utils/constants';
import { getMonthDays, getFirstDayOfMonth, getMonthName, getTodayStr, formatDateShort } from '../utils/dates';
import { Plus, ChevronLeft, ChevronRight, CalendarDays, Trash2 } from 'lucide-react';

export default function CalendarPage() {
  const [events, setEvents] = useLocalStorage('lifetrack_events', []);
  const [todos] = useLocalStorage('lifetrack_todos', []);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', time: '', type: 'event', description: '' });
  const today = getTodayStr();

  const daysInMonth = getMonthDays(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  // Merge calendar events + todo due dates
  const allEvents = useMemo(() => {
    const calEvents = events.map(e => ({ ...e, source: 'event' }));
    const todoEvents = todos
      .filter(t => t.dueDate && !t.completed)
      .map(t => ({
        id: `todo-${t.id}`, title: t.title, date: t.dueDate,
        type: 'deadline', color: '#EF4444', source: 'todo',
      }));
    return [...calEvents, ...todoEvents];
  }, [events, todos]);

  const getEventsForDate = (dateStr) => allEvents.filter(e => e.date === dateStr);

  const openAddForDate = (dateStr) => {
    setForm({ title: '', date: dateStr, time: '', type: 'event', description: '' });
    setModalOpen(true);
  };

  const addEvent = () => {
    if (!form.title.trim() || !form.date) return;
    const eventType = EVENT_TYPES[form.type];
    setEvents([...events, {
      id: generateId(), title: form.title, date: form.date, time: form.time,
      type: form.type, color: eventType?.color || '#3B82F6',
      description: form.description,
    }]);
    setModalOpen(false);
  };

  const deleteEvent = (id) => setEvents(events.filter(e => e.id !== id));

  // Build calendar grid
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Calendar</h1>
        <Button onClick={() => { setForm({ ...form, date: today }); setModalOpen(true); }} size="sm">
          <Plus size={16} /> Add Event
        </Button>
      </div>

      <Card>
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="p-2 rounded-lg border-0 cursor-pointer"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            {getMonthName(month)} {year}
          </h2>
          <button onClick={nextMonth} className="p-2 rounded-lg border-0 cursor-pointer"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {dayNames.map(d => (
            <div key={d} className="text-center text-[11px] font-medium py-2"
              style={{ color: 'var(--text-muted)' }}>{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-[1px]">
          {calendarDays.map((day, i) => {
            if (!day) return <div key={`empty-${i}`} className="min-h-[80px]" />;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = getEventsForDate(dateStr);
            const isToday = dateStr === today;
            const isSelected = dateStr === selectedDate;

            return (
              <div
                key={dateStr}
                onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                className="min-h-[80px] p-1.5 rounded-lg cursor-pointer transition-all"
                style={{
                  background: isSelected ? 'var(--color-accent-muted)' : 'transparent',
                  border: isToday ? '1px solid var(--color-accent)' : '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'var(--bg-hover)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent';
                }}
              >
                <div className={`text-xs font-medium mb-1 ${isToday ? 'flex items-center justify-center w-6 h-6 rounded-full' : ''}`}
                  style={{
                    color: isToday ? 'white' : 'var(--text-primary)',
                    background: isToday ? 'var(--color-accent)' : 'transparent',
                  }}>
                  {day}
                </div>
                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} className="text-[9px] px-1 py-0.5 rounded truncate font-medium"
                      style={{ background: `${ev.color}20`, color: ev.color }}>
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[9px] px-1" style={{ color: 'var(--text-muted)' }}>
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Selected date detail */}
      {selectedDate && (
        <Card className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {formatDateShort(selectedDate)}
            </h3>
            <Button size="sm" variant="secondary" onClick={() => openAddForDate(selectedDate)}>
              <Plus size={14} /> Add
            </Button>
          </div>
          {getEventsForDate(selectedDate).length === 0 ? (
            <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>No events on this day</p>
          ) : (
            <div className="space-y-2">
              {getEventsForDate(selectedDate).map(ev => (
                <div key={ev.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}>
                  <div className="w-1.5 h-8 rounded-full" style={{ background: ev.color }} />
                  <div className="flex-1">
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{ev.title}</div>
                    <div className="text-[11px] flex gap-2" style={{ color: 'var(--text-muted)' }}>
                      {ev.time && <span>{ev.time}</span>}
                      <Badge size="xs" color={ev.color} bg={`${ev.color}15`}>
                        {ev.source === 'todo' ? 'Task' : EVENT_TYPES[ev.type]?.label || ev.type}
                      </Badge>
                    </div>
                  </div>
                  {ev.source !== 'todo' && (
                    <button onClick={() => deleteEvent(ev.id)}
                      className="p-1 rounded border-0 cursor-pointer"
                      style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Add Event Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Event" maxWidth="440px">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Event title" required id="event-title" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Date" type="date" value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} required id="event-date" />
            <Input label="Time" type="time" value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })} id="event-time" />
          </div>
          <Select label="Type" value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={Object.entries(EVENT_TYPES).map(([k, v]) => ({ value: k, label: v.label }))}
            id="event-type" />
          <Textarea label="Description" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Additional details..." rows={2} id="event-desc" />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={addEvent}>Add Event</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
