import React, { useEffect, useState } from 'react';

const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 1000;

/** US-03/US-05: create + edit form, shared. */
export default function TaskForm({ initialTask, onSubmit, onCancel, submitting }) {
  const [title, setTitle] = useState(initialTask ? initialTask.title : '');
  const [description, setDescription] = useState(initialTask ? initialTask.description || '' : '');
  const [validationError, setValidationError] = useState(null);

  useEffect(() => {
    setTitle(initialTask ? initialTask.title : '');
    setDescription(initialTask ? initialTask.description || '' : '');
  }, [initialTask]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Title is required.');
      return;
    }
    if (trimmedTitle.length > TITLE_MAX_LENGTH) {
      setValidationError(`Title must be ${TITLE_MAX_LENGTH} characters or fewer.`);
      return;
    }
    if (description.length > DESCRIPTION_MAX_LENGTH) {
      setValidationError(`Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`);
      return;
    }
    setValidationError(null);
    onSubmit({ title: trimmedTitle, description: description.trim() || undefined });
  }

  return (
    <form className="card space-y-4 p-5" onSubmit={handleSubmit}>
      <h2 className="text-lg font-semibold text-neutral-900">
        {initialTask ? 'Edit task' : 'New task'}
      </h2>

      {validationError && (
        <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-700">{validationError}</p>
      )}

      <div>
        <label className="label" htmlFor="task-title">Title</label>
        <input
          id="task-title"
          className="input"
          value={title}
          maxLength={TITLE_MAX_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Finish quarterly report"
        />
      </div>

      <div>
        <label className="label" htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          className="input min-h-[96px]"
          value={description}
          maxLength={DESCRIPTION_MAX_LENGTH}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional details…"
        />
      </div>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : initialTask ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  );
}
