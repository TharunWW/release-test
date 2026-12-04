import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import Spinner from '../common/Spinner.jsx';
import ErrorBanner from '../common/ErrorBanner.jsx';
import { formatDisplayDate } from '../../utils/dateUtils.js';

/** EmployeeUI's own request history, newest first (matches backend ordering), no pagination (Q3=A). */
export default function MyRequestsList({ requests, loading, error }) {
  if (loading) return <Spinner label="Loading your requests…" />;
  if (error) return <ErrorBanner message={error} />;
  if (requests.length === 0) {
    return <EmptyState title="No leave requests yet" description="Submit your first request above." />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Dates</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Reason</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
              Manager Comment
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {requests.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 text-sm text-gray-900">
                {formatDisplayDate(r.start_date)} – {formatDisplayDate(r.end_date)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{r.reason}</td>
              <td className="px-4 py-3 text-sm">
                <StatusBadge status={r.status} />
              </td>
              <td className="px-4 py-3 text-sm text-gray-500">{r.manager_comment || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
