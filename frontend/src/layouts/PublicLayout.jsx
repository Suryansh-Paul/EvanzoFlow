import { Outlet, useLocation } from 'react-router-dom';
import Atmosphere from '../components/particles/Atmosphere';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

// Logged-out mode: top navbar only, no sidebar.
export default function PublicLayout() {
  const { pathname } = useLocation();
  const landing = pathname === '/';
  return (
    <div className="relative min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-surface-4 focus:px-4 focus:py-2 focus:text-sm">Skip to content</a>
      <Atmosphere intensity={landing ? 'subtle' : 'faint'} />
      <div className="relative z-10 flex min-h-screen flex-col">
        <PublicNavbar />
        <main id="main" className={landing ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-5 pb-10 pt-12 sm:px-8 lg:pt-16'}>
          <Outlet />
        </main>
        <PublicFooter />
      </div>
    </div>
  );
}
