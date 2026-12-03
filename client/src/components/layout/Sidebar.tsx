import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronsLeft, ChevronsRight, X } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { MODULES } from '@/routes/modules';
import { cn } from '@/utils/cn';
import { transitions } from '@/lib/motion';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const items = MODULES.filter((m) => m.inSidebar);

function NavItems({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {items.map(({ key, label, path, icon: Icon, placeholder }) => (
        <NavLink
          key={key}
          to={path}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors',
              collapsed && 'justify-center px-0',
              isActive ? 'bg-white/15 text-white' : 'text-white/65 hover:bg-white/8 hover:text-white',
            )
          }
        >
          <Icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="flex-1 truncate">{label}</span>}
          {!collapsed && placeholder && (
            <span className="bg-accent/25 text-accent rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase">Soon</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Desktop */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? '5.25rem' : '17rem' }}
        transition={transitions.base}
        className="bg-primary sticky top-0 hidden h-screen shrink-0 flex-col lg:flex"
      >
        <div className={cn('flex h-(--size-navbar) items-center px-6', collapsed && 'justify-center px-0')}>
          <Logo collapsed={collapsed} />
        </div>
        <NavItems collapsed={collapsed} />
        <div className="p-3">
          <button
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-white/65 transition-colors hover:bg-white/8 hover:text-white',
              collapsed && 'justify-center px-0',
            )}
          >
            {collapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
            {!collapsed && 'Collapse'}
          </button>
        </div>
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-ink/40 absolute inset-0"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={transitions.base}
              className="bg-primary absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col"
            >
              <div className="flex h-(--size-navbar) items-center justify-between px-6">
                <Logo />
                <button onClick={onCloseMobile} className="text-white/70 hover:text-white" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavItems collapsed={false} onNavigate={onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
