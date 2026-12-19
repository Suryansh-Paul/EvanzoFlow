// Spring serialises LocalDateTime as an ISO string (or, in some configs, an array).
export function parseApiDate(value) {
  if (!value) return null;
  if (Array.isArray(value)) {
    const [y, m, d, h = 0, mi = 0, s = 0] = value;
    return new Date(y, m - 1, d, h, mi, s);
  }
  if (value instanceof Date) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const pad = (n) => String(n).padStart(2, '0');

// <input type="datetime-local"> value -> LocalDateTime string the backend accepts
export function toLocalDateTime(inputValue) {
  if (!inputValue) return null;
  return inputValue.length === 16 ? `${inputValue}:00` : inputValue;
}

// Date|string -> value for <input type="datetime-local">
export function toInputValue(value) {
  const d = parseApiDate(value);
  if (!d) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDate(value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = parseApiDate(value);
  return d ? d.toLocaleDateString(undefined, opts) : '—';
}

export function formatTime(value) {
  const d = parseApiDate(value);
  return d ? d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '—';
}

export function formatDateTime(value) {
  const d = parseApiDate(value);
  return d ? `${formatDate(d)} · ${formatTime(d)}` : '—';
}

export function timeAgo(value) {
  const d = parseApiDate(value);
  if (!d) return '';
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
}
