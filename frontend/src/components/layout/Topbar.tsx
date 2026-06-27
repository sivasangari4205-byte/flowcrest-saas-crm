import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar } from '../ui/Avatar';
import { dashboardApi } from '../../api/dashboard';
import { Activity } from '../../types';
import { timeAgo } from '../../utils/format';

export function Topbar({ onOpenMobile, pageTitle }: { onOpenMobile: () => void; pageTitle?: string }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dashboardApi
      .overview()
      .then((d) => setActivities(d.recentActivities))
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 px-4 lg:px-8 h-16 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md">
      <button
        onClick={onOpenMobile}
        className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
      >
        <Menu size={20} />
      </button>

      <div className="hidden sm:flex items-center gap-2.5 flex-1 max-w-md bg-[var(--surface-2)] border border-[var(--border)] rounded-xl px-3.5 py-2">
        <Search size={16} className="text-[var(--text-muted)] shrink-0" />
        <input
          placeholder="Search customers, leads, tickets..."
          className="bg-transparent outline-none text-sm w-full text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
      </div>

      <p className="sm:hidden font-display font-semibold text-[var(--text-primary)] flex-1 truncate">
        {pageTitle}
      </p>

      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-2)] transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative" ref={ref}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-2)] transition-colors"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {activities.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink animate-pulse-glow" />
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-[var(--surface)] border border-[var(--border)] rounded-xl2 shadow-card-dark p-2 z-50"
              >
                <p className="px-3 py-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">
                  Notifications
                </p>
                {activities.length === 0 ? (
                  <p className="px-3 py-6 text-sm text-center text-[var(--text-muted)]">
                    No notifications yet
                  </p>
                ) : (
                  activities.map((a) => (
                    <div
                      key={a.id}
                      className="px-3 py-2.5 rounded-lg hover:bg-[var(--surface-2)] transition-colors"
                    >
                      <p className="text-sm text-[var(--text-primary)] leading-snug">{a.description}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{timeAgo(a.createdAt)}</p>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Link to="/profile" className="ml-1">
          <Avatar name={user?.name || ''} src={user?.profilePicture} size={36} />
        </Link>
      </div>
    </header>
  );
}
