import React, { useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import EmptyState from '../common/EmptyState';

const ROLE_OPTIONS = ['user', 'admin'];

/** US-07: view all users, US-09: change role, US-10: delete user. */
export default function UserList({ users, currentUserId, onChangeRole, onDeleteUser }) {
  const [pendingDelete, setPendingDelete] = useState(null);

  if (users.length === 0) {
    return <EmptyState icon="👥" title="No users found" />;
  }

  return (
    <div className="card overflow-hidden">
      <table className="min-w-full divide-y divide-neutral-200">
        <thead className="bg-neutral-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Email</th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">Role</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-neutral-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-4 py-3 text-sm text-neutral-900">
                {user.email}
                {user.id === currentUserId && (
                  <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">You</span>
                )}
              </td>
              <td className="px-4 py-3 text-sm">
                <select
                  className="input w-auto py-1"
                  value={user.role}
                  onChange={(e) => onChangeRole(user, e.target.value)}
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3 text-right">
                <button type="button" className="btn-danger" onClick={() => setPendingDelete(user)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete user?"
        message={
          pendingDelete
            ? `This will permanently delete "${pendingDelete.email}", all of their tasks, and all feedback they wrote or received.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={() => {
          onDeleteUser(pendingDelete);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
