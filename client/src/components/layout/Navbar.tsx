import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LifeBuoy, LogOut, Menu, Search, Settings, User } from 'lucide-react';
import { Breadcrumb, Dropdown, DropdownItem, type Crumb } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { findModuleByPath } from '@/routes/modules';
import { getInitials } from '@/utils/format';

const ROLE_LABELS = { admin: 'Business Admin', tech_partner: 'TECH PARTNER', customer: 'Customer' } as const;

function useBreadcrumbs(): Crumb[] {
  const { pathname } = useLocation();
  const module = findModuleByPath(pathname);
  if (!module) return [{ label: 'TEKZO' }];
  const crumbs: Crumb[] = [{ label: 'TEKZO', to: '/dashboard' }, { label: module.label, to: module.path }];
  if (pathname.endsWith('/new')) crumbs.push({ label: 'New' });
  else if (pathname.endsWith('/edit')) crumbs.push({ label: 'Edit' });
  else if (pathname !== module.path) crumbs.push({ label: 'Details' });
  return crumbs;
}

export function Navbar({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const crumbs = useBreadcrumbs();
  const [query, setQuery] = useState('');

  // Global search currently covers customers; more modules join as they are built.
  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/customers?search=${encodeURIComponent(term)}` : '/customers');
  };

  return (
    <header className="border-line bg-canvas/85 sticky top-0 z-30 flex h-(--size-navbar) items-center gap-3 border-b px-4 backdrop-blur sm:px-8">
      <button onClick={onOpenMobileMenu} className="text-ink hover:bg-sage-light rounded-xl p-2 lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden min-w-0 md:block">
        <Breadcrumb items={crumbs} />
      </div>

      <form onSubmit={onSearch} className="relative ml-auto w-full max-w-sm" role="search">
        <Search className="text-muted pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customers…"
          aria-label="Search customers"
          className="border-line bg-surface placeholder:text-muted/70 focus:border-sage focus:ring-sage/30 h-11 w-full rounded-full border pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
        />
      </form>

      <Link to="/notifications" className="text-ink hover:bg-sage-light rounded-xl p-2.5" aria-label="Notifications">
        <Bell className="h-5 w-5" />
      </Link>

      <Dropdown
        trigger={({ toggle }) => (
          <button onClick={toggle} className="hover:bg-sage-light flex items-center gap-3 rounded-full p-1 pr-3 transition-colors" aria-label="Account menu">
            <span className="bg-primary flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white">
              {getInitials(profile?.displayName ?? 'U')}
            </span>
            <span className="hidden text-left sm:block">
              <span className="text-ink block text-sm leading-tight font-semibold">{profile?.displayName}</span>
              <span className="text-muted block text-xs">{profile ? ROLE_LABELS[profile.role] : ''}</span>
            </span>
          </button>
        )}
      >
        {({ close }) => (
          <>
            <div className="border-line mb-1 border-b px-3 pt-1 pb-3">
              <p className="text-ink truncate text-sm font-semibold">{profile?.displayName}</p>
              <p className="text-muted truncate text-xs">{profile?.email}</p>
            </div>
            <DropdownItem onClick={() => { close(); navigate('/profile'); }}>
              <User className="h-4 w-4" /> Profile
            </DropdownItem>
            <DropdownItem onClick={() => { close(); navigate('/settings'); }}>
              <Settings className="h-4 w-4" /> Settings
            </DropdownItem>
            <DropdownItem onClick={() => { close(); navigate('/support'); }}>
              <LifeBuoy className="h-4 w-4" /> Support
            </DropdownItem>
            <DropdownItem danger onClick={() => { close(); void signOut(); }}>
              <LogOut className="h-4 w-4" /> Sign out
            </DropdownItem>
          </>
        )}
      </Dropdown>
    </header>
  );
}
