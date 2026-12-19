import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import Logo from '../brand/Logo';
import Button from '../common/Button';

const linkCls = (active) => `rounded-md px-3 py-1.5 text-sm transition-colors ${active ? 'text-fg' : 'text-fg-2 hover:text-fg'}`;

function SearchBox({ id, inputRef, query, setQuery, onSubmit, noun, showKbd = false, className = '' }) {
  return (
    <form onSubmit={onSubmit} role="search" className={className}>
      <label htmlFor={id} className="sr-only">Search {noun}</label>
      <div className="group relative">
        {/* Ambient glow halo on hover/focus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[7px] bg-gradient-to-r from-white/0 via-white/25 to-white/0 opacity-0 blur-[2px] transition-opacity duration-500 ease-out group-hover:opacity-60 group-focus-within:opacity-100"
        />
        <div className="relative flex h-9 items-center gap-1.5 overflow-hidden rounded-md border border-white/10 bg-white/[0.03] pl-1.5 pr-2 transition-[border-color,background-color,box-shadow] duration-300 ease-out group-hover:border-white/25 group-hover:shadow-[0_0_18px_rgba(255,255,255,0.04)] group-focus-within:border-white/40 group-focus-within:bg-[#0c0c0c] group-focus-within:shadow-[0_0_0_3px_rgba(255,255,255,0.07),0_0_24px_rgba(255,255,255,0.07)]">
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
            aria-label={`Search ${noun}`}
            title={`Search ${noun}`}
            className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded text-fg-3 transition-all duration-300 ease-out hover:bg-white/[0.09] hover:text-fg focus-visible:bg-white/[0.09] focus-visible:text-fg focus-visible:outline-none active:scale-90 group-hover:text-fg-2 group-focus-within:text-fg [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-out hover:[&_svg]:-rotate-12 hover:[&_svg]:scale-110"
          >
            <Search size={15} aria-hidden="true" />
          </button>
          <input
            id={id}
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${noun}…`}
            className="relative z-10 h-full min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-fg-3 placeholder:transition-colors placeholder:duration-300 focus:outline-none group-focus-within:placeholder:text-fg-2/70"
          />
          {showKbd && (
            <kbd
              className={`pointer-events-none relative z-10 hidden shrink-0 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-fg-3 transition-all duration-300 ease-out lg:block ${
                query
                  ? 'scale-90 opacity-0'
                  : 'group-hover:border-white/25 group-hover:text-fg-2 group-focus-within:translate-x-1 group-focus-within:scale-95 group-focus-within:opacity-0'
              }`}
            >
              Ctrl K
            </kbd>
          )}
        </div>
      </div>
    </form>
  );
}

export default function PublicNavbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef(null);
  const target = pathname.startsWith('/companies') ? { path: '/companies', noun: 'companies' } : { path: '/jobs', noun: 'jobs' };

  useEffect(() => setOpen(false), [pathname]);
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

  const anchor = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    if (pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${id}`);
    } else {
      navigate({ pathname: '/', hash: `#${id}` });
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    navigate(q ? `${target.path}?q=${encodeURIComponent(q)}` : target.path);
    input.current?.blur();
  };

  const links = (
    <>
      <NavLink to="/jobs" className={({ isActive }) => linkCls(isActive)}>Jobs</NavLink>
      <NavLink to="/companies" className={({ isActive }) => linkCls(isActive)}>Companies</NavLink>
      <a href="/#candidates" onClick={anchor('candidates')} className={linkCls(false)}>For Candidates</a>
      <a href="/#employers" onClick={anchor('employers')} className={linkCls(false)}>For Employers</a>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#050505]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="EVANZOFLOW home" className="shrink-0"><Logo /></Link>
        <nav aria-label="Primary" className="ml-4 hidden items-center gap-1 lg:flex">{links}</nav>

        <SearchBox
          id="public-search"
          inputRef={input}
          query={query}
          setQuery={setQuery}
          onSubmit={submit}
          noun={target.noun}
          showKbd
          className="ml-auto hidden min-w-0 max-w-xs flex-1 md:block"
        />

        <div className="ml-auto hidden items-center gap-2 md:ml-0 md:flex">
          <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>Log in</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/register')}>Sign up</Button>
        </div>

        <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open} className="ml-auto rounded-md p-2 text-fg-2 hover:bg-white/[0.05] hover:text-fg md:hidden">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.07] bg-[#050505]/95 px-4 pb-5 pt-3 md:hidden">
          <SearchBox
            id="public-search-mobile"
            query={query}
            setQuery={setQuery}
            onSubmit={submit}
            noun={target.noun}
            className="mb-3"
          />
          <nav className="flex flex-col [&>*]:py-2.5 [&>*]:text-base" aria-label="Mobile">{links}</nav>
          <div className="mt-4 flex gap-2">
            <Button className="flex-1" onClick={() => navigate('/login')}>Log in</Button>
            <Button variant="primary" className="flex-1" onClick={() => navigate('/register')}>Sign up</Button>
          </div>
        </div>
      )}
    </header>
  );
}
