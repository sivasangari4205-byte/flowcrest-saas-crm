import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, GitBranch, Ticket, UserCog, BarChart3,
  UserCircle, LogOut, Sparkles, CreditCard, GitMerge, Code2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { Avatar } from '../ui/Avatar';
import { ROLE_LABELS } from '../../utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'sales', 'support'] },
  { to: '/customers', label: 'Customers', icon: Users, roles: ['admin', 'sales', 'support'] },
  { to: '/pipeline', label: 'Pipeline', icon: GitBranch, roles: ['admin', 'sales'] },
  { to: '/tickets', label: 'Support Tickets', icon: Ticket, roles: ['admin', 'support'] },
  { to: '/employees', label: 'Employees', icon: UserCog, roles: ['admin'], section: 'Management' },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['admin'] },
  { to: '/workflows', label: 'Workflows', icon: GitMerge, roles: ['admin'] },
  { to: '/billing', label: 'Billing', icon: CreditCard, roles: ['admin'] },
  { to: '/api-marketplace', label: 'API Marketplace', icon: Code2, roles: ['admin'] },
  { to: '/profile', label: 'Profile', icon: UserCircle, roles: ['admin', 'sales', 'support'], section: 'Account' },
];

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  // Group items by section
  const sections: { label?: string; items: NavItem[] }[] = [];
  let currentGroup: NavItem[] = [];
  let currentSection: string | undefined = undefined;

  for (const item of items) {
    if (item.section !== currentSection) {
      if (currentGroup.length) sections.push({ label: currentSection, items: currentGroup });
      currentGroup = [item];
      currentSection = item.section;
    } else {
      currentGroup.push(item);
    }
  }
  if (currentGroup.length) sections.push({ label: currentSection, items: currentGroup });

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onCloseMobile} />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-[260px] bg-ink-950 border-r border-white/5 flex flex-col z-50 transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-6 py-6">
          <div className="relative w-9 h-9 rounded-xl bg-neon-gradient flex items-center justify-center shrink-0">
            <Sparkles size={18} className="text-white" />
            <div className="absolute inset-0 rounded-xl bg-neon-gradient blur-md opacity-50 -z-10" />
          </div>
          <div>
            <p className="font-display font-bold text-white leading-none">Flowcrest</p>
            <p className="text-[11px] text-mist-500 mt-0.5">CRM Platform</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          {sections.map((section, si) => (
            <div key={si}>
              {section.label && (
                <p className="text-[10px] font-semibold text-mist-500 uppercase tracking-widest px-3.5 mb-1">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        `rim-glow group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 ${
                          isActive
                            ? 'is-active bg-white/[0.06] text-white'
                            : 'text-mist-400 hover:text-white hover:bg-white/[0.04]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={17} className={isActive ? 'text-violet' : 'text-mist-500 group-hover:text-mist-300'} />
                          {item.label}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
            <Avatar name={user.name} src={user.profilePicture} size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-mist-500 truncate">{ROLE_LABELS[user.role]}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-1 w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-mist-400 hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
