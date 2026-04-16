function pad(value) {
  return String(value).padStart(2, '0');
}

export function getDueDateInputValue(value) {
  if (!value) return '';

  if (typeof value === 'string') {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) {
      return match[1];
    }
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function formatDueDate(value, locale = 'en-US') {
  const dateOnly = getDueDateInputValue(value);
  if (!dateOnly) return '';

  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateOnly}T00:00:00.000Z`));
}

export function getTodayDateValue(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDaysToDateValue(value, days) {
  const dateOnly = getDueDateInputValue(value);
  if (!dateOnly) return '';

  const [year, month, day] = dateOnly.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);

  return getTodayDateValue(date);
}

export function isOverdueDate(value, now = new Date()) {
  const dateOnly = getDueDateInputValue(value);
  if (!dateOnly) return false;

  return dateOnly < getTodayDateValue(now);
}

export function isDueWithinDays(value, days, now = new Date()) {
  const dateOnly = getDueDateInputValue(value);
  if (!dateOnly) return false;

  const today = getTodayDateValue(now);
  const end = addDaysToDateValue(today, days);

  return dateOnly >= today && dateOnly <= end;
}

export function getDueDateState(value, now = new Date()) {
  if (!getDueDateInputValue(value)) return null;
  if (isOverdueDate(value, now)) return 'overdue';
  if (isDueWithinDays(value, 1, now)) return 'dueSoon';
  return 'normal';
}
