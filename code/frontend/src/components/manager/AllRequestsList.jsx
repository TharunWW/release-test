import StatusBadge from '../common/StatusBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import Spinner from '../common/Spinner.jsx';
import ErrorBanner from '../common/ErrorBanner.jsx';
import ApproveRejectControl from './ApproveRejectControl.jsx';
import { formatDisplayDate } from '../../utils/dateUtils.js';

/**
 * ManagerUI's all-requests list, newest first (matches backend ordering), no pagination
 * (Q3=A). Shows a shortened `employee_id` since this unit has no users lookup available to
 * a Manager (GET /api/users is Admin-only) — per `domain-entities.md`'s documented fallback.
 */
export default function AllRequestsList({ requests, loading, error, onApprove, onReject }) {
  if (loading) return <Spinner label="Loading requests…" />;
  if (error) return <ErrorBanner message={error} />;
  if (requests.length === 0) {
    return <EmptyState title="No leave requests yet" description="Submitted requests will appear here." />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Employee</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Dates</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Reason</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {requests.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.employee_id.slice(0, 8)}</td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {formatDisplayDate(r.start_date)} – {formatDisplayDate(r.end_date)}
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">{r.reason}</td>
              <td className="px-4 py-3 text-sm">
                <div className="space-y-1">
                  <StatusBadge status={r.status} />
                  {r.manager_comment && <p className="text-xs text-gray-500">&quot;{r.manager_comment}&quot;</p>}
                </div>
              </td>
              <td className="px-4 py-3">
                {r.status === 'Pending' ? (
                  <ApproveRejectControl request={r} onApprove={onApprove} onReject={onReject} />
                ) : (
                  <span className="text-xs text-gray-400">No action needed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
