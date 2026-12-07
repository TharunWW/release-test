import React from 'react';
import RatingControl from './RatingControl';

/** US-04/05/06/11/12: single task row with rating, edit and delete actions. */
export default function TaskItem({ task, onEdit, onDelete }) {
  return (
    <li className="card flex items-start justify-between gap-4 p-4 transition-shadow hover:shadow-card-hover">
      <div className="min-w-0">
        <h3 className="truncate text-base font-semibold text-neutral-900">{task.title}</h3>
        {task.description && (
          <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-500">{task.description}</p>
        )}
        <RatingControl taskId={task.id} myRating={task.myRating ?? null} />
      </div>
      <div className="flex shrink-0 gap-2">
        <button type="button" className="btn-secondary" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </li>
  );
}
