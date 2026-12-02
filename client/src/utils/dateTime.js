/**
 * Utilities for converting naive UTC database timestamps and ISO timestamps
 * into the user's current local system date/time everywhere in the UI.
 */

export function parseServerTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const raw = String(value).trim();
  if (!raw) return null;

  // Date-only values (YYYY-MM-DD) should map to local calendar midnight
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  // Naive timestamps from SQLite datetime('now') or SQLAlchemy datetime.utcnow
  // lack a timezone indicator; normalize them as UTC so JS shifts to local system time.
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  const normalized = hasTimezone ? raw : `${raw.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  const fallback = new Date(raw);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function formatSystemDateTime(value) {
  const date = parseServerTimestamp(value);
  if (!date) return value ? String(value) : '-';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatSystemDate(value) {
  const date = parseServerTimestamp(value);
  if (!date) return value ? String(value) : '';
  return date.toLocaleDateString('en-GB');
}

export function formatSystemTime(value) {
  const date = parseServerTimestamp(value);
  if (!date) return value ? String(value) : 'Recently';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getLocalDateKey(value = new Date()) {
  const date = parseServerTimestamp(value);
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
