import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Pencil, Search, User } from 'lucide-react';
import Logo from '../brand/Logo';
import Avatar from '../common/Avatar';
import Dropdown, { MenuItem } from '../common/Dropdown';
import NotificationMenu from './NotificationMenu';
import { useAuth } from '../../context/AuthContext';

// Search only targets endpoints that exist: jobs, companies and (for employers) candidates.
function searchTarget(pathname, isEmployer) {
  if (pathname.startsWith('/companies')) return { path: '/companies', noun: 'companies' };
  if (pathname.startsWith('/candidates') && isEmployer) return { path: '/candidates', noun: 'candidates' };
  return { path: '/jobs', noun: 'jobs' };
}

export default function Navbar({ onMenu }) {
  const { profile, logout, isEmployer } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const input = useRef(null);
  const target = searchTarget(pathname, isEmployer);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `${target.path}?q=${encodeURIComponent(q)}` : target.path);
    input.current?.blur();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center gap-3 border-b border-line bg-[#050505]/80 px-3 backdrop-blur-md sm:px-5">
      <div className="flex items-center gap-1 sm:gap-3">
        <button type="button" onClick={onMenu} aria-label="Toggle navigation" className="rounded-md p-2 text-fg-2 transition-colors hover:bg-white/[0.05] hover:text-fg">
          <Menu size={20} />
        </button>
        <Link to="/dashboard" aria-label="EVANZOFLOW home" className="hidden sm:block"><Logo /></Link>
        <Link to="/dashboard" aria-label="EVANZOFLOW home" className="sm:hidden"><Logo compact /></Link>
      </div>

      <form onSubmit={submit} role="search" className="mx-auto min-w-0 max-w-md flex-1">
        <label htmlFor="global-search" className="sr-only">Search {target.noun}</label>
        <div className="group relative">
          {/* Ambient glow halo on hover/focus */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-[7px] bg-gradient-to-r from-white/0 via-white/25 to-white/0 opacity-0 blur-[2px] transition-opacity duration-500 ease-out group-hover:opacity-60 group-focus-within:opacity-100"
          />
          <div className="relative flex h-9 items-center gap-1.5 overflow-hidden rounded-md border border-line-2 bg-surface-2 pl-1.5 pr-2 transition-[border-color,background-color,box-shadow] duration-300 ease-out group-hover:border-white/25 group-hover:shadow-[0_0_18px_rgba(255,255,255,0.04)] group-focus-within:border-white/45 group-focus-within:bg-[#0c0c0c] group-focus-within:shadow-[0_0_0_3px_rgba(255,255,255,0.07),0_0_24px_rgba(255,255,255,0.07)]">
            {/* Top hairline beam */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px scale-x-50 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 transition-all duration-500 ease-out group-hover:scale-x-100 group-hover:opacity-55 group-focus-within:scale-x-100 group-focus-within:opacity-100"
            />
            {/* Single-pass metallic sheen sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent transition-transform duration-0 ease-out group-hover:translate-x-[350%] group-hover:duration-700 group-focus-within:translate-x-[350%] group-focus-within:duration-700"
            />
            <button
              type="submit"
              aria-label={`Search ${target.noun}`}
              title={`Search ${target.noun}`}
              className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded text-fg-3 transition-all duration-300 ease-out hover:bg-white/[0.09] hover:text-fg focus-visible:bg-white/[0.09] focus-visible:text-fg focus-visible:outline-none active:scale-90 group-hover:text-fg-2 group-focus-within:text-fg [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-out hover:[&_svg]:-rotate-12 hover:[&_svg]:scale-110"
            >
              <Search size={15} aria-hidden="true" />
            </button>
            <input
              id="global-search"
              ref={input}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${target.noun}…`}
              className="relative z-10 h-full min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-fg-3 placeholder:transition-colors placeholder:duration-300 focus:outline-none group-focus-within:placeholder:text-fg-2/70"
            />
            <kbd
              className={`pointer-events-none relative z-10 hidden shrink-0 rounded border border-line-3 px-1.5 py-0.5 text-[10px] text-fg-3 transition-all duration-300 ease-out md:block ${
                query
                  ? 'scale-90 opacity-0'
                  : 'group-hover:border-white/25 group-hover:text-fg-2 group-focus-within:translate-x-1 group-focus-within:scale-95 group-focus-within:opacity-0'
              }`}
            >
              Ctrl K
            </kbd>
          </div>
        </div>
      </form>

      <div className="flex items-center gap-1 sm:gap-2">
        <NotificationMenu />
        <Dropdown
          label="Account"
          trigger={({ props }) => (
            <button type="button" aria-label="Account menu" className="rounded-full p-0.5 transition-shadow hover:shadow-[0_0_0_2px_rgba(255,255,255,0.25)]" {...props}>
              <Avatar name={profile?.name} src={profile?.profileImageUrl} size={34} />
            </button>
          )}
        >
          {({ close }) => (
            <div>
              <div className="border-b border-line px-4 py-3.5">
                <p className="truncate text-sm font-medium text-fg">{profile?.name}</p>
                <p className="truncate text-xs text-fg-3">{profile?.email}</p>
              </div>
              <div className="py-1">
                <MenuItem as={Link} to="/profile" icon={User} onClick={close}>View Profile</MenuItem>
                <MenuItem as={Link} to="/profile/edit" icon={Pencil} onClick={close}>Edit Profile</MenuItem>
              </div>
              <div className="border-t border-line py-1">
                <MenuItem icon={LogOut} onClick={() => { close(); logout(); }}>Sign out</MenuItem>
              </div>
            </div>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
