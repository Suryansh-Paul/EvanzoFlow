import { useCallback, useRef, useState } from 'react';
import { useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Atmosphere from '../components/particles/Atmosphere';
import Navbar from '../components/layout/Navbar';
import Sidebar, { SIDEBAR_COLLAPSED, SIDEBAR_EXPANDED } from '../components/layout/Sidebar';
import Footer from '../components/layout/Footer';
import SlideDots from '../components/layout/SlideDots';
import SlideHint from '../components/layout/SlideHint';
import { getNavItems, intensityFor } from '../components/layout/navConfig';
import { useAuth } from '../context/AuthContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useSlideNavigation } from '../hooks/useSlideNavigation';
import { SIDEBAR_KEY } from '../constants';

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1';
  } catch {
    return false;
  }
}

export default function AppLayout() {
  const { role } = useAuth();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const reduce = useReducedMotion();

  // The sidebar order is also the scroll order: Dashboard → … → Profile → Footer.
  const items = getNavItems(role);
  const { index, go } = useSlideNavigation(items, { enabled: !mobileOpen });

  // Direction of the slide: down the sequence = forward, up = backward.
  const prev = useRef({ path: pathname, index });
  const dir = useRef(1);
  if (prev.current.path !== pathname) {
    dir.current = index !== -1 && prev.current.index !== -1 && index < prev.current.index ? -1 : 1;
    prev.current = { path: pathname, index };
  }

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const toggle = () => {
    if (isDesktop) {
      setCollapsed((c) => {
        try {
          localStorage.setItem(SIDEBAR_KEY, c ? '0' : '1');
        } catch {
          /* ignore */
        }
        return !c;
      });
    } else {
      setMobileOpen((o) => !o);
    }
  };

  const variants = {
    enter: (d) => ({ opacity: 0, y: reduce ? 0 : d * 56, scale: reduce ? 1 : 0.992 }),
    center: { opacity: 1, y: 0, scale: 1, transition: { duration: reduce ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] } },
    exit: (d) => ({ opacity: 0, y: reduce ? 0 : d * -40, scale: reduce ? 1 : 0.992, transition: { duration: reduce ? 0.01 : 0.2, ease: 'easeIn' } }),
  };

  const isLast = index === items.length - 1;
  const next = index !== -1 ? items[index + 1] : null;
  const showFooter = index === -1 || isLast;

  return (
    <div className="relative min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-surface-4 focus:px-4 focus:py-2 focus:text-sm">
        Skip to content
      </a>
      <Atmosphere intensity={intensityFor(pathname)} />
      <Navbar onMenu={toggle} />
      <Sidebar isDesktop={isDesktop} collapsed={collapsed} mobileOpen={mobileOpen} onCloseMobile={closeMobile} />
      <SlideDots items={items} index={index} onSelect={(to) => navigate(to)} />

      {/* Normal document flow: one browser scrollbar. At a page's edge, one more gesture slides to the neighbouring route. */}
      <div
        className="relative z-10 flex min-h-screen flex-col pt-16 transition-[padding-left] duration-200 lg:pl-[var(--sb)]"
        style={{ '--sb': `${collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED}px` }}
      >
        <AnimatePresence mode="wait" custom={dir.current} initial={false} onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
          <motion.div key={pathname} custom={dir.current} variants={variants} initial="enter" animate="center" exit="exit" className="flex flex-1 flex-col">
            <main id="main" className="flex-1 px-5 pb-10 pt-12 sm:px-8 lg:px-14 lg:pt-20">
              <div className="mx-auto w-full max-w-6xl">
                {outlet}
                <SlideHint next={next} onGo={() => go(1)} />
              </div>
            </main>
            {showFooter && <Footer items={items} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
