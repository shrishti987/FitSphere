import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Dumbbell,
  Utensils,
  Target,
  LineChart,
  HeartPulse,
  Users,
  Bot,
  Briefcase,
  Settings,
  Bell,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import useNotifications from '../../hooks/useNotifications';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Nutrition', icon: Utensils },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/wellness', label: 'Wellness', icon: HeartPulse },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/ai-coach', label: 'AI Coach', icon: Bot },
];

const TRAINER_NAV_ITEM = { to: '/trainer-portal', label: 'Trainer Portal', icon: Briefcase };

const SECONDARY_NAV_ITEMS = [
  { to: '/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function NavItem({ item, isCollapsed, badgeCount, onClick }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
          isActive
            ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
            : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-active-indicator"
              className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-[var(--color-primary)]"
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            />
          )}
          <span className="relative shrink-0">
            <Icon size={19} strokeWidth={isActive ? 2.25 : 2} />
            {Boolean(badgeCount) && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[0.625rem] font-semibold text-white">
                {badgeCount > 9 ? '9+' : badgeCount}
              </span>
            )}
          </span>
          {!isCollapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  );
}

NavItem.propTypes = {
  item: PropTypes.shape({
    to: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    icon: PropTypes.elementType.isRequired,
  }).isRequired,
  isCollapsed: PropTypes.bool.isRequired,
  badgeCount: PropTypes.number,
  onClick: PropTypes.func,
};

NavItem.defaultProps = {
  badgeCount: 0,
  onClick: undefined,
};

function Sidebar({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) {
  const { isTrainer } = useAuth();
  const { unreadCount } = useNotifications();

  const navItems = isTrainer ? [...NAV_ITEMS, TRAINER_NAV_ITEM] : NAV_ITEMS;

  const sidebarContent = (showLabels) => (
    <div className="flex h-full flex-col">
      <div className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between border-b border-[var(--color-border)] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]">
            <Dumbbell size={16} className="text-white" />
          </div>
          {showLabels && (
            <span className="truncate text-base font-bold text-[var(--color-text)]">
              FitSphere
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <NavItem key={item.to} item={item} isCollapsed={!showLabels} onClick={onCloseMobile} />
        ))}
      </nav>

      <div className="flex flex-col gap-1 border-t border-[var(--color-border)] px-3 py-4">
        {SECONDARY_NAV_ITEMS.map((item) => (
          <NavItem
            key={item.to}
            item={item}
            isCollapsed={!showLabels}
            badgeCount={item.showBadge ? unreadCount : 0}
            onClick={onCloseMobile}
          />
        ))}

        <button
          type="button"
          onClick={onToggleCollapse}
          className="mt-2 hidden items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] lg:flex"
        >
          {isCollapsed ? <ChevronsRight size={19} /> : <ChevronsLeft size={19} />}
          {showLabels && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className="fixed inset-y-0 left-0 z-[var(--z-sticky)] hidden border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] lg:block"
        style={{
          width: isCollapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)',
        }}
      >
        {sidebarContent(!isCollapsed)}
      </aside>

      <motion.aside
        initial={false}
        animate={{ x: isMobileOpen ? 0 : '-100%' }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-y-0 left-0 z-[var(--z-overlay)] block w-[var(--sidebar-width)] border-r border-[var(--color-border)] bg-[var(--color-surface)] lg:hidden"
      >
        {sidebarContent(true)}
      </motion.aside>
    </>
  );
}

Sidebar.propTypes = {
  isCollapsed: PropTypes.bool.isRequired,
  onToggleCollapse: PropTypes.func.isRequired,
  isMobileOpen: PropTypes.bool.isRequired,
  onCloseMobile: PropTypes.func.isRequired,
};

export default Sidebar;