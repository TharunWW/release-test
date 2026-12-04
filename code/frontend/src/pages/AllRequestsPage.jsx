import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient.js';
import AllRequestsList from '../components/manager/AllRequestsList.jsx';

/** Process 6: Manager leave review. Available to Manager and Admin (FE-BR4). */
export default function AllRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAllRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.request('GET', '/api/leave-requests');
      setRequests(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllRequests();
  }, [loadAllRequests]);

  async function applyDecision(id, action, comment) {
    try {
      const updated = await apiClient.request('PATCH', `/api/leave-requests/${id}/${action}`, {
        managerComment: comment,
      });
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      if (err.status === 409) {
        // Another Manager already decided it — re-fetch so the UI never shows stale actions.
        await loadAllRequests();
      }
      throw err;
    }
  }

  async function handleApprove(id, comment) {
    await applyDecision(id, 'approve', comment);
  }

  async function handleReject(id, comment) {
    await applyDecision(id, 'reject', comment);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">All Leave Requests</h1>
      <AllRequestsList
        requests={requests}
        loading={loading}
        error={error}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
