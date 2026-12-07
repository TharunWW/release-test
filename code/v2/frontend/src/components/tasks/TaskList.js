import React from 'react';
import TaskItem from './TaskItem';
import EmptyState from '../common/EmptyState';

/** US-04: lists the current user's own tasks; designed empty state when none exist. */
export default function TaskList({ tasks, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        icon="🗂️"
        title="No tasks yet"
        message="Create your first task above to get started."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
