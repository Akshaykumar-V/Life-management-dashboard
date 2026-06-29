import { Routes, Route, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './components/Layout/Sidebar';
import MobileNav from './components/Layout/MobileNav';
import Dashboard from './pages/Dashboard';
import TodoList from './pages/TodoList';
import TaskTracker from './pages/TaskTracker';
import Notes from './pages/Notes';
import HabitTracker from './pages/HabitTracker';
import Goals from './pages/Goals';
import CalendarPage from './pages/Calendar';
import JobTracker from './pages/JobTracker';
import QuickLinks from './pages/QuickLinks';
import Pomodoro from './pages/Pomodoro';
import SettingsPage from './pages/Settings';
import { Menu } from 'lucide-react';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="app-layout">
      <Sidebar 
        mobileOpen={mobileMenuOpen} 
        onMobileClose={() => setMobileMenuOpen(false)} 
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      <MobileNav />

      {/* Mobile header with hamburger */}
      <div
        className="fixed top-0 left-0 right-0 z-30 md:hidden flex items-center px-4 h-14 border-b"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg border-0 cursor-pointer"
          style={{ background: 'transparent', color: 'var(--text-primary)' }}
        >
          <Menu size={20} />
        </button>
        <span className="ml-2 font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          LifeTrack
        </span>
      </div>

      <main 
        className="main-content md:mt-0 mt-14 transition-all duration-300 ease-in-out"
        style={{ marginLeft: sidebarCollapsed ? '72px' : '260px' }}
      >
        <div key={location.pathname} className="page-enter">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/todos" element={<TodoList />} />
            <Route path="/tracker" element={<TaskTracker />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/habits" element={<HabitTracker />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/jobs" element={<JobTracker />} />
            <Route path="/links" element={<QuickLinks />} />
            <Route path="/pomodoro" element={<Pomodoro />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
