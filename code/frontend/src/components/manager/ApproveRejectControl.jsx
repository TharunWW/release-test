import { useState } from 'react';
import { Check, X } from 'lucide-react';
import ErrorBanner from '../common/ErrorBanner.jsx';

/**
 * Per-row approve/reject control, rendered only for `status === 'Pending'` rows (FE-BR5).
 * On a 409 CONFLICT (another Manager already decided it), the parent re-fetches the list so
 * stale action buttons never linger.
 */
export default function ApproveRejectControl({ request, onApprove, onReject }) {
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleAction(action) {
    setSubmitting(true);
    setError(null);
    try {
      await action(request.id, comment.trim() || undefined);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-w-[200px] space-y-2">
      <ErrorBanner message={error} />
      <input
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment"
        disabled={submitting}
        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleAction(onApprove)}
          className="flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Approve
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleAction(onReject)}
          className="flex items-center gap-1 rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Reject
        </button>
      </div>
    </div>
  );
}
