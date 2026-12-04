import React from 'react';

/** Designed error-state presentation — visually distinct, not just red text. */
export default function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-md border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700" role="alert">
      <span aria-hidden="true">⚠️</span>
      <span>{message}</span>
    </div>
  );
}
