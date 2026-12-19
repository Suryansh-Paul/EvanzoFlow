import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Scroll-to-route navigation, with native scrolling always taking priority:
//  1. A wheel gesture can only change route once the page is already at its top/bottom boundary.
//  2. At the boundary, intentional overscroll must accumulate (>= OVERSCROLL_PX). The accumulator resets on
//     direction change or after IDLE_MS without wheel input, and a gesture that merely *arrived* at the
//     boundary (momentum from normal scrolling) never counts.
//  3. After a route change, wheel navigation is locked for COOLDOWN_MS and scroll resets to 0.
const OVERSCROLL_PX = 160;
const IDLE_MS = 250;
const ARRIVAL_GRACE_MS = 150;
const COOLDOWN_MS = 900;
const SWIPE_THRESHOLD = 90;

const root = () => document.scrollingElement || document.documentElement;
const atBottom = () => root().scrollTop + root().clientHeight >= root().scrollHeight - 2;
const atTop = () => root().scrollTop <= 0;

// True when the event happens inside a dialog/drawer or a nested scroller that can still scroll that way.
function insideBlocking(target, dy) {
  for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
    if (el.matches('[role="dialog"],[aria-modal="true"]')) return true;
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
      if (dy === 0) return true;
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}

const modalOpen = () => document.body.style.overflow === 'hidden';

export function useSlideNavigation(items, { enabled = true } = {}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const path = pathname.replace(/\/$/, '') || '/';
  const index = items.findIndex((i) => i.to === path);

  const live = useRef({});
  live.current = { items, index, enabled: enabled && index !== -1 };
  const lockUntil = useRef(0);

  const go = useCallback(
    (dir) => {
      const { items: list, index: i } = live.current;
      const target = list[i + dir];
      if (!target) return false;
      lockUntil.current = performance.now() + COOLDOWN_MS;
      navigate(target.to);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return true;
    },
    [navigate],
  );

  // Route changed by any means (sidebar, dots, links): start the cooldown too.
  useEffect(() => {
    lockUntil.current = performance.now() + COOLDOWN_MS;
  }, [pathname]);

  useEffect(() => {
    // Signed accumulator: > 0 = pushing down past the bottom, < 0 = pushing up past the top.
    const s = { acc: 0, last: -Infinity, nativeAt: -Infinity };

    const onWheel = (e) => {
      const { enabled: on, items: list, index: i } = live.current;
      if (!on || e.ctrlKey || modalOpen() || document.querySelector('[aria-modal="true"]')) return;
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * unit;
      if (!dy || Math.abs(dy) < Math.abs(e.deltaX * unit)) return;
      if (insideBlocking(e.target, dy)) return;

      const now = performance.now();
      const dir = dy > 0 ? 1 : -1;
      const gap = now - s.last;
      s.last = now;

      if (now < lockUntil.current) {
        e.preventDefault(); // swallow trailing momentum so one swipe can never skip pages
        s.acc = 0;
        return;
      }

      // Rule 1: native scrolling always completes first. Down needs the bottom, up needs the very top.
      const atEdge = dir > 0 ? atBottom() : atTop();
      if (!atEdge || !list[i + dir]) {
        s.acc = 0;
        s.nativeAt = now;
        return;
      }

      // Momentum from the scroll that just *arrived* at the edge is not an intentional push.
      if (now - s.nativeAt < ARRIVAL_GRACE_MS) {
        s.nativeAt = now;
        return;
      }

      // Rule 2: accumulate; reset on direction change or after IDLE_MS of inactivity.
      if (gap > IDLE_MS || Math.sign(s.acc) !== dir) s.acc = 0;
      s.acc += dy;
      e.preventDefault();
      if (Math.abs(s.acc) >= OVERSCROLL_PX) {
        const d = Math.sign(s.acc);
        s.acc = 0;
        go(d); // d = 1 -> next route, d = -1 -> previous route
      }
    };

    // Touch: same boundary rules, using a deliberate swipe that began at the edge.
    let touch = null;
    const onTouchStart = (e) => {
      const { enabled: on } = live.current;
      if (!on || e.touches.length !== 1 || modalOpen()) { touch = null; return; }
      touch = { y: e.touches[0].clientY, top: atTop(), bottom: atBottom(), blocked: insideBlocking(e.target, 0) };
    };
    const onTouchEnd = (e) => {
      if (!touch || touch.blocked || performance.now() < lockUntil.current) { touch = null; return; }
      const dy = touch.y - e.changedTouches[0].clientY; // >0 = swipe up = next
      const dir = dy > SWIPE_THRESHOLD ? 1 : dy < -SWIPE_THRESHOLD ? -1 : 0;
      const ok = dir > 0 ? touch.bottom && atBottom() : dir < 0 ? touch.top && atTop() : false;
      touch = null;
      if (dir && ok) go(dir);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [go]);

  return { index, go };
}
