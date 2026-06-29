import { NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { NAV_ITEMS } from '../../utils/constants';
import {
  LayoutDashboard, CheckSquare, BarChart3, FileText, Flame,
  Target, CalendarDays, Briefcase, Link2, Timer, Settings,
  Sun, Moon, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { useState } from 'react';

const iconMap = {
  LayoutDashboard, CheckSquare, BarChart3, FileText, Flame,
  Target, CalendarDays, Briefcase, Link2, Timer, Settings
};

export default function Sidebar({ mobileOpen, onMobileClose, collapsed, setCollapsed }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-50
          flex flex-col
          border-r transition-all duration-300 ease-in-out
          ${collapsed ? 'w-[72px]' : 'w-[260px]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 flex-shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm"
                style={{ background: 'var(--color-accent)' }}
              >
                L
              </div>
              <span className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
                LifeTrack
              </span>
            </div>
          )}
          {collapsed && (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm mx-auto"
              style={{ background: 'var(--color-accent)' }}
            >
              L
            </div>
          )}
          <button
            onClick={onMobileClose}
            className="md:hidden p-1 rounded-md hover:opacity-70"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <div className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = iconMap[item.icon];
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={onMobileClose}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg
                    text-[13.5px] font-medium no-underline
                    transition-all duration-150
                    ${collapsed ? 'justify-center px-0' : ''}
                  `}
                  style={{
                    background: isActive ? 'var(--color-accent-muted)' : 'transparent',
                    color: isActive ? 'var(--color-accent)' : 'var(--text-secondary)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'var(--bg-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }
                  }}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Bottom controls */}
        <div className="flex-shrink-0 px-3 pb-4 space-y-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className={`
              flex items-center gap-3 w-full px-3 py-2.5 rounded-lg
              text-[13.5px] font-medium
              transition-all duration-150 cursor-pointer border-0
              ${collapsed ? 'justify-center px-0' : ''}
            `}
            style={{
              background: 'transparent',
              color: 'var(--text-secondary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          {/* Collapse toggle - desktop only */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`
              hidden md:flex items-center gap-3 w-full px-3 py-2.5 rounded-lg
              text-[13.5px] font-medium
              transition-all duration-150 cursor-pointer border-0
              ${collapsed ? 'justify-center px-0' : ''}
            `}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-hover)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-muted)';
            }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
