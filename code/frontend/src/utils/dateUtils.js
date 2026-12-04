export function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

/** Formats a YYYY-MM-DD date string for display as MM/DD/YYYY. */
export function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${month}/${day}/${year}`;
}

/** Formats an ISO 8601 datetime string using the browser's locale conventions. */
export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '';
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  return parsed.toLocaleString();
}
