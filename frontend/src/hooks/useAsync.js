import { useCallback, useEffect, useRef, useState } from 'react';

// Runs an async loader on mount / when deps change. Ignores stale responses.
export function useAsync(loader, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const run = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const execute = useCallback(async ({ silent = false } = {}) => {
    const ticket = ++run.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loaderRef.current();
      if (ticket === run.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (ticket === run.current) setState((s) => ({ data: silent ? s.data : null, loading: false, error }));
    }
  }, []);

  useEffect(() => {
    if (enabled) execute();
    else setState({ data: null, loading: false, error: null });
    return () => {
      run.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return { ...state, reload: execute, setData: (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })) };
}
