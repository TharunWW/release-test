import React from 'react';
import EmptyState from '../common/EmptyState';
import RatingControl from '../tasks/RatingControl';

/** US-08: view all tasks across all users, with owner shown per task. US-11: admin can rate any task. */
export default function AllTasksList({ tasks }) {
  if (tasks.length === 0) {
    return <EmptyState icon="🗂️" title="No tasks in the system yet" />;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="card p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-neutral-900">{task.title}</h3>
              {task.description && (
                <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-500">{task.description}</p>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-info-50 px-2.5 py-1 text-xs font-medium text-info-700">
              {task.ownerEmail}
            </span>
          </div>
          <RatingControl taskId={task.id} myRating={task.myRating ?? null} />
        </li>
      ))}
    </ul>
  );
}
