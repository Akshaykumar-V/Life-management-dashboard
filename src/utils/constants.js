export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
  { id: 'todos', label: 'To-Do List', path: '/todos', icon: 'CheckSquare' },
  { id: 'tracker', label: 'Task Tracker', path: '/tracker', icon: 'BarChart3' },
  { id: 'notes', label: 'Notes', path: '/notes', icon: 'FileText' },
  { id: 'habits', label: 'Habits', path: '/habits', icon: 'Flame' },
  { id: 'goals', label: 'Goals', path: '/goals', icon: 'Target' },
  { id: 'calendar', label: 'Calendar', path: '/calendar', icon: 'CalendarDays' },
  { id: 'jobs', label: 'Job Tracker', path: '/jobs', icon: 'Briefcase' },
  { id: 'links', label: 'Quick Links', path: '/links', icon: 'Link2' },
  { id: 'pomodoro', label: 'Pomodoro', path: '/pomodoro', icon: 'Timer' },
  { id: 'settings', label: 'Settings', path: '/settings', icon: 'Settings' },
];

export const PRIORITIES = {
  high: { label: 'High', color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
  medium: { label: 'Medium', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  low: { label: 'Low', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
};

export const JOB_STATUSES = {
  applied: { label: 'Applied', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
  interview: { label: 'Interview', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  offer: { label: 'Offer', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
  rejected: { label: 'Rejected', color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
};

export const EVENT_TYPES = {
  deadline: { label: 'Deadline', color: '#EF4444' },
  exam: { label: 'Exam', color: '#F59E0B' },
  event: { label: 'Event', color: '#3B82F6' },
};

export const DEFAULT_CATEGORIES = [
  'Work', 'Study', 'Personal', 'Health', 'Finance', 'Creative', 'Social', 'Other'
];

export const CHART_COLORS = [
  '#7C5CFC', '#3B82F6', '#22C55E', '#F59E0B', '#EF4444',
  '#EC4899', '#06B6D4', '#8B5CF6', '#F97316', '#14B8A6'
];

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}
