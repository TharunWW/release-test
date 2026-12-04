import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiClient } from '../api/apiClient.js';
import UserList from '../components/admin/UserList.jsx';
import UserFormModal from '../components/admin/UserFormModal.jsx';

/** Process 4: Admin user management. */
export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalState, setModalState] = useState(null); // { mode: 'create'|'edit', initialValues? }

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.request('GET', '/api/users');
      setUsers(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreate(payload) {
    const created = await apiClient.request('POST', '/api/users', payload);
    setUsers((prev) => [created, ...prev]);
    setModalState(null);
  }

  async function handleEdit(id, payload) {
    const updated = await apiClient.request('PUT', `/api/users/${id}`, payload);
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    setModalState(null);
  }

  async function handleDeactivate(user) {
    if (!window.confirm(`Deactivate ${user.name}? They will no longer be able to log in.`)) return;
    try {
      const updated = await apiClient.request('PATCH', `/api/users/${user.id}/deactivate`);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Manage Users</h1>
        <button
          type="button"
          onClick={() => setModalState({ mode: 'create' })}
          className="flex items-center gap-1.5 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create User
        </button>
      </div>

      <UserList
        users={users}
        loading={loading}
        error={error}
        onEdit={(user) => setModalState({ mode: 'edit', initialValues: user })}
        onDeactivate={handleDeactivate}
      />

      {modalState && (
        <UserFormModal
          mode={modalState.mode}
          initialValues={modalState.initialValues}
          onClose={() => setModalState(null)}
          onSubmit={(payload) =>
            modalState.mode === 'create'
              ? handleCreate(payload)
              : handleEdit(modalState.initialValues.id, payload)
          }
        />
      )}
    </div>
  );
}
