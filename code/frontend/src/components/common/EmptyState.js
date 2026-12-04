import React from 'react';

/** Designed empty state — real copy + icon, never a bare string. */
export default function EmptyState({ title, message, icon }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-0 px-6 py-12 text-center">
      <div className="mb-3 text-4xl" aria-hidden="true">
        {icon || '🗒️'}
      </div>
      <h3 className="text-base font-semibold text-neutral-800">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-neutral-500">{message}</p>}
    </div>
  );
}
