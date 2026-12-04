import { Pencil, UserX } from 'lucide-react';
import EmptyState from '../common/EmptyState.jsx';
import Spinner from '../common/Spinner.jsx';
import ErrorBanner from '../common/ErrorBanner.jsx';

/**
 * AdminUI's user list (FE-BR6): a "Deactivated" badge and a disabled Deactivate button for
 * any `is_active === false` user — the row is never hidden. No pagination (Q3=A).
 */
export default function UserList({ users, loading, error, onEdit, onDeactivate }) {
  if (loading) return <Spinner label="Loading users…" />;
  if (error) return <ErrorBanner message={error} />;
  if (users.length === 0) {
    return <EmptyState title="No users yet" description="Create the first user to get started." />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Name</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Email</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Role</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{u.name}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{u.role}</td>
              <td className="px-4 py-3 text-sm">
                {u.is_active ? (
                  <span className="inline-flex rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex rounded-full bg-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600">
                    Deactivated
                  </span>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(u)}
                    aria-label={`Edit ${u.name}`}
                    className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!u.is_active}
                    onClick={() => onDeactivate(u)}
                    aria-label={`Deactivate ${u.name}`}
                    className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                  >
                    <UserX className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
