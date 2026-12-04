import React, { useCallback, useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import UserList from '../components/admin/UserList';
import AllTasksList from '../components/admin/AllTasksList';
import Spinner from '../components/common/Spinner';
import ErrorBanner from '../components/common/ErrorBanner';

/** US-07–US-10: Admin-only panel. Only reachable via RoleGuard. */
export default function AdminPanelPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('users');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersData, tasksData] = await Promise.all([
        apiClient.get('/api/admin/users'),
        apiClient.get('/api/admin/tasks'),
      ]);
      setUsers(usersData.users);
      setTasks(tasksData.tasks);
    } catch (err) {
      setError(err.message || 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleChangeRole(targetUser, role) {
    setError(null);
    try {
      await apiClient.patch(`/api/admin/users/${targetUser.id}/role`, { role });
      await loadData();
    } catch (err) {
      // Surfaces the zero-admin safeguard message verbatim (BR-12).
      setError(err.message || 'Unable to update role.');
    }
  }

  async function handleDeleteUser(targetUser) {
    setError(null);
    try {
      await apiClient.del(`/api/admin/users/${targetUser.id}`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to delete user.');
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl text-neutral-900">Admin Panel</h1>
        <p className="mt-1 text-sm text-neutral-500">Manage users, roles, and view every task in the system.</p>
      </div>

      <ErrorBanner message={error} />

      <div className="flex gap-2 border-b border-neutral-200">
        <button
          type="button"
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'users' ? 'border-b-2 border-brand-600 text-brand-700' : 'text-neutral-500 hover:text-neutral-700'}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          type="button"
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'tasks' ? 'border-b-2 border-brand-600 text-brand-700' : 'text-neutral-500 hover:text-neutral-700'}`}
          onClick={() => setActiveTab('tasks')}
        >
          All Tasks
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading admin data…" />
      ) : activeTab === 'users' ? (
        <UserList
          users={users}
          currentUserId={user ? user.id : null}
          onChangeRole={handleChangeRole}
          onDeleteUser={handleDeleteUser}
        />
      ) : (
        <AllTasksList tasks={tasks} />
      )}
    </div>
  );
}
