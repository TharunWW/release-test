import React, { useCallback, useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import TaskForm from '../components/tasks/TaskForm';
import TaskList from '../components/tasks/TaskList';
import Spinner from '../components/common/Spinner';
import ErrorBanner from '../components/common/ErrorBanner';
import ConfirmDialog from '../components/common/ConfirmDialog';

/** US-03–US-06: the signed-in user's own task dashboard. */
export default function TaskDashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get('/api/tasks');
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message || 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setError(null);
    try {
      if (editingTask) {
        await apiClient.put(`/api/tasks/${editingTask.id}`, values);
      } else {
        await apiClient.post('/api/tasks', values);
      }
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    try {
      await apiClient.del(`/api/tasks/${pendingDelete.id}`);
      setPendingDelete(null);
      await loadTasks();
    } catch (err) {
      setPendingDelete(null);
      setError(err.message || 'Unable to delete task.');
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl text-neutral-900">My Tasks</h1>
        <p className="mt-1 text-sm text-neutral-500">Create, edit, rate, and track your own tasks.</p>
      </div>

      <ErrorBanner message={error} />

      <TaskForm
        key={editingTask ? editingTask.id : 'new'}
        initialTask={editingTask}
        onSubmit={handleSubmit}
        onCancel={editingTask ? () => setEditingTask(null) : undefined}
        submitting={submitting}
      />

      {loading ? (
        <Spinner label="Loading your tasks…" />
      ) : (
        <TaskList tasks={tasks} onEdit={setEditingTask} onDelete={setPendingDelete} />
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete task?"
        message={
          pendingDelete
            ? `This will permanently delete "${pendingDelete.title}" and any feedback on it.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
