import { useEffect, useId, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { skillService } from '../../services/skillService';
import { MIN_QUERY_LENGTH, skillTaxonomyService } from '../../services/skillTaxonomyService';
import { useAsync } from '../../hooks/useAsync';
import { useDebounce } from '../../hooks/useDebounce';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils/errors';
import ErrorState from '../common/ErrorState';
import { Skeleton } from '../common/Skeleton';

// Same chip UI as before. The input is now an autocomplete: only skills from the existing
// EVANZOFLOW list or the ESCO taxonomy can be chosen; free text can never be saved.
// value: array of skill ids. initialNames maps the profile's skill names onto ids once the list loads.
export default function SkillPicker({ value, onChange, initialNames = [] }) {
  const { data: skills, loading, error, reload, setData } = useAsync(() => skillService.list(), []);
  const toast = useToast();
  const listId = useId();
  const wrap = useRef(null);
  const seeded = useRef(false);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState({ status: 'idle', items: [] }); // idle | loading | ready | error
  const [adding, setAdding] = useState(false);
  const debounced = useDebounce(filter.trim(), 300);
  const closeList = () => setOpen(false);
  useClickOutside(wrap, closeList, open);

  useEffect(() => {
    if (!skills || seeded.current) return;
    seeded.current = true;
    if (!value.length && initialNames.length) {
      onChange(skills.filter((s) => initialNames.includes(s.name)).map((s) => s.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skills]);

  // Debounced taxonomy lookup (starts at MIN_QUERY_LENGTH characters)
  useEffect(() => {
    if (debounced.length < MIN_QUERY_LENGTH) {
      setRemote({ status: 'idle', items: [] });
      return undefined;
    }
    const controller = new AbortController();
    setRemote((r) => ({ ...r, status: 'loading' }));
    skillTaxonomyService
      .search(debounced, { signal: controller.signal })
      .then((items) => setRemote({ status: 'ready', items }))
      .catch((err) => {
        if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;
        setRemote({ status: 'error', items: [] });
      });
    return () => controller.abort();
  }, [debounced]);

  const query = filter.trim().toLowerCase();
  const searching = query.length >= MIN_QUERY_LENGTH;

  // Suggestions: existing EVANZOFLOW skills first, then taxonomy matches that don't duplicate them.
  const localMatches = searching ? (skills || []).filter((s) => s.name.toLowerCase().includes(query)).slice(0, 6) : [];
  const localNames = new Set(localMatches.map((s) => s.name.toLowerCase()));
  const remoteMatches = remote.items.filter((r) => !localNames.has(r.name.toLowerCase()));
  const options = [
    ...localMatches.map((s) => ({ key: `l${s.id}`, name: s.name, detail: s.category, skill: s })),
    ...remoteMatches.map((r) => ({ key: `r${r.uri || r.name}`, name: r.name, detail: r.detail })),
  ];
  const stale = filter.trim() !== debounced;
  const waiting = searching && (stale || remote.status === 'loading');

  useEffect(() => setActive(0), [debounced, options.length]);

  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  const choose = async (opt) => {
    if (adding) return;
    if (opt.skill) {
      if (!value.includes(opt.skill.id)) onChange([...value, opt.skill.id]);
    } else {
      // Taxonomy skill not yet in EVANZOFLOW: register its canonical name once, then select it.
      const existing = (skills || []).find((s) => s.name.toLowerCase() === opt.name.toLowerCase());
      if (existing) {
        if (!value.includes(existing.id)) onChange([...value, existing.id]);
      } else {
        setAdding(true);
        try {
          const created = await skillService.create({ name: opt.name, category: 'ESCO' });
          setData((list) => [...(list || []), created]);
          onChange([...value, created.id]);
        } catch (err) {
          toast.error(errorMessage(err));
          setAdding(false);
          return;
        }
        setAdding(false);
      }
    }
    setFilter('');
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, Math.max(options.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault(); // never submit the surrounding form from this field
      if (open && options[active]) choose(options[active]);
    }
  };

  if (loading) {
    return <div className="flex flex-wrap gap-2" role="status" aria-label="Loading skills">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}</div>;
  }
  if (error) return <ErrorState error={error} onRetry={reload} className="py-8" />;

  const visibleChips = skills.filter((s) => s.name.toLowerCase().includes(query));
  const clearedAll = value.length === 0 && initialNames.length > 0;
  const showList = open && searching;

  return (
    <div>
      <div ref={wrap} className="relative mb-4">
        <input
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Filter skills…"
          aria-label="Search skills"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && options[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className="field-control"
        />
        {showList && (
          <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-40 mt-2 max-h-72 overflow-y-auto rounded-lg border border-line-3 bg-surface-2 py-1 shadow-pop">
            {options.map((o, i) => {
              const selected = o.skill ? value.includes(o.skill.id) : false;
              return (
                <li
                  key={o.key}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => { e.preventDefault(); choose(o); }}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm ${i === active ? 'bg-white/[0.06] text-fg' : 'text-fg-2'}`}
                >
                  <span className="truncate">{o.name}{o.detail && <span className="ml-2 text-xs text-fg-3">{o.detail}</span>}</span>
                  {selected && <Check size={14} className="shrink-0 text-white" aria-label="Already selected" />}
                </li>
              );
            })}
            {waiting && options.length === 0 && (
              <li className="flex items-center gap-2 px-4 py-3 text-sm text-fg-3" role="status"><Loader2 size={14} className="animate-spin" />Searching skills…</li>
            )}
            {!waiting && remote.status === 'error' && (
              <li className="px-4 py-3 text-xs text-fg-3" role="status">Couldn’t reach the skills directory{options.length ? ' — showing saved skills only.' : '. Try again in a moment.'}</li>
            )}
            {!waiting && remote.status !== 'error' && options.length === 0 && (
              <li className="px-4 py-3 text-sm text-fg-3" role="status">No recognised skills match “{filter.trim()}”.</li>
            )}
          </ul>
        )}
        {open && !searching && filter.length > 0 && <p className="mt-2 text-xs text-fg-3">Keep typing — suggestions start at {MIN_QUERY_LENGTH} characters.</p>}
      </div>

      {skills.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-3 px-4 py-6 text-center text-sm text-fg-2">No skills yet. Search above and pick from the suggestions.</p>
      ) : (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Skills">
          {visibleChips.map((s) => {
            const on = value.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                title={s.category}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${on ? 'border-white/40 bg-white/10 text-white' : 'border-line-3 bg-surface-2 text-fg-2 hover:border-white/25 hover:text-fg'}`}
              >
                {s.name}
              </button>
            );
          })}
          {visibleChips.length === 0 && <p className="text-sm text-fg-3">No saved skills match “{filter}”.</p>}
        </div>
      )}

      {clearedAll && <p className="mt-3 text-xs text-fg-3">Heads up: the API can’t remove every skill at once, so your existing skills stay if you save with none selected.</p>}
    </div>
  );
}
