import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import PageTransition from './PageTransition';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'fitsphere-sidebar-collapsed';

function getInitialCollapsedState() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
  } catch (storageError) {
    return false;
  }
}

/**
 * DashboardLayout
 *
 * The authenticated app shell: a fixed Sidebar (collapsible to icon-only
 * width on desktop, slide-over on mobile), a Topbar, and the active page
 * rendered through Outlet. Sidebar collapse state lives here because both
 * the Sidebar itself and this layout's content offset need to agree on it.
 */
function DashboardLayout() {
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(getInitialCollapsedState);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(isSidebarCollapsed));
    } catch (storageError) {
      // Storage unavailable (private browsing, etc.) — collapse state simply
      // won't persist across sessions, which is an acceptable degradation.
    }
  }, [isSidebarCollapsed]);

  // Close the mobile slide-over automatically whenever the route changes,
  // so navigating to a page doesn't leave the overlay sidebar open on top.
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  const toggleSidebarCollapsed = () => setIsSidebarCollapsed((collapsed) => !collapsed);
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);
  const toggleMobileSidebar = () => setIsMobileSidebarOpen((open) => !open);

  return (
    <div className="min-h-screen w-full bg-[var(--color-bg)]">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={closeMobileSidebar}
      />

      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeMobileSidebar}
            className="fixed inset-0 z-[var(--z-overlay)] bg-black/60 lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        className={[
          'flex min-h-screen flex-col transition-[margin-left] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
          isSidebarCollapsed ? 'lg:ml-[var(--sidebar-width-collapsed)]' : 'lg:ml-[var(--sidebar-width)]',
        ].join(' ')}
      >
        <Topbar onToggleMobileSidebar={toggleMobileSidebar} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <PageTransition
              key={location.pathname}
              className="mx-auto w-full max-w-[var(--content-max-width)]"
            >
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;