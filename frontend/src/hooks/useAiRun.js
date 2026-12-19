import { useCallback, useEffect, useRef, useState } from 'react';
import { aiErrorMessage } from '../services/aiService';
import { useToast } from '../context/ToastContext';

// Runs an AI call whenever `open` becomes true or `deps` change. Surfaces backend messages in a toast + returns them for banners.
export function useAiRun(fn, deps, { open, enabled = true }) {
  const toast = useToast();
  const [state, setState] = useState({ data: null, loading: false, error: null });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const ticket = useRef(0);

  const run = useCallback(async () => {
    const t = ++ticket.current;
    setState({ data: null, loading: true, error: null });
    try {
      const data = await fnRef.current();
      if (t === ticket.current) setState({ data, loading: false, error: null });
    } catch (err) {
      if (t !== ticket.current) return;
      const message = aiErrorMessage(err);
      setState({ data: null, loading: false, error: message });
      toast.error(message);
    }
  }, [toast]);

  useEffect(() => {
    if (open && enabled) run();
    return () => { ticket.current += 1; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, enabled, ...deps]);

  return { ...state, run };
}
