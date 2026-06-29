import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, BarChart3, FileText, Flame,
  Target, CalendarDays, Briefcase, Timer, MoreHorizontal
} from 'lucide-react';
import { useState } from 'react';

const mainItems = [
  { path: '/', icon: LayoutDashboard, label: 'Home' },
  { path: '/todos', icon: CheckSquare, label: 'Tasks' },
  { path: '/notes', icon: FileText, label: 'Notes' },
  { path: '/habits', icon: Flame, label: 'Habits' },
  { path: '/pomodoro', icon: Timer, label: 'Focus' },
];

const moreItems = [
  { path: '/tracker', icon: BarChart3, label: 'Tracker' },
  { path: '/goals', icon: Target, label: 'Goals' },
  { path: '/calendar', icon: CalendarDays, label: 'Calendar' },
  { path: '/jobs', icon: Briefcase, label: 'Jobs' },
];

export default function MobileNav() {
  const location = useLocation();
  const [showMore, setShowMore] = useState(false);

  const renderItem = (item) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={() => setShowMore(false)}
        className="flex flex-col items-center gap-0.5 py-1.5 px-2 no-underline min-w-[56px]"
        style={{
          color: isActive ? 'var(--color-accent)' : 'var(--text-muted)',
        }}
      >
        <Icon size={20} strokeWidth={isActive ? 2.2 : 1.6} />
        <span className="text-[10px] font-medium">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* More menu overlay */}
      {showMore && (
        <>
          <div className="fixed inset-0 bg-black/30" onClick={() => setShowMore(false)} />
          <div
            className="absolute bottom-full left-0 right-0 p-3 border-t flex justify-around"
            style={{
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            {moreItems.map(renderItem)}
          </div>
        </>
      )}

      {/* Bottom nav bar */}
      <nav
        className="flex items-center justify-around px-2 border-t"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
          paddingBottom: 'env(safe-area-inset-bottom, 4px)',
        }}
      >
        {mainItems.map(renderItem)}
        <button
          onClick={() => setShowMore(!showMore)}
          className="flex flex-col items-center gap-0.5 py-1.5 px-2 border-0 bg-transparent cursor-pointer min-w-[56px]"
          style={{ color: showMore ? 'var(--color-accent)' : 'var(--text-muted)' }}
        >
          <MoreHorizontal size={20} strokeWidth={1.6} />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>
    </div>
  );
}
