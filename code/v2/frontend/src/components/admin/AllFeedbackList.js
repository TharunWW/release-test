import React from 'react';
import EmptyState from '../common/EmptyState';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function Stars({ rating }) {
  return (
    <span className="inline-flex items-center gap-2" data-testid="feedback-rating">
      <span aria-hidden="true" className="text-base leading-none">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= rating ? 'text-amber-400' : 'text-neutral-300'}>
            ★
          </span>
        ))}
      </span>
      <span className="text-xs font-medium text-neutral-600">{rating}/5</span>
    </span>
  );
}

/** US-13: read-only table of all feedback (task, user, rating, date). No filters, no delete. */
export default function AllFeedbackList({ feedback }) {
  if (!feedback || feedback.length === 0) {
    return (
      <EmptyState
        icon="⭐"
        title="No feedback yet"
        message="Ratings submitted on tasks will appear here."
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="min-w-full divide-y divide-neutral-200" data-testid="feedback-table">
        <thead className="bg-neutral-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Task</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">User</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Rating</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {feedback.map((f) => (
            <tr key={f.id} className="hover:bg-neutral-50">
              <td className="max-w-xs truncate px-4 py-3 text-sm font-medium text-neutral-900">{f.taskTitle}</td>
              <td className="px-4 py-3 text-sm text-neutral-600">{f.userEmail}</td>
              <td className="px-4 py-3 text-sm">
                <Stars rating={f.rating} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-neutral-500">{formatDate(f.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
