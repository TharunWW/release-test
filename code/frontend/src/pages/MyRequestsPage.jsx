import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient.js';
import LeaveRequestForm from '../components/employee/LeaveRequestForm.jsx';
import MyRequestsList from '../components/employee/MyRequestsList.jsx';

/**
 * Process 5: Employee leave request submission + history. Available to any authenticated
 * role (FE-BR4) — any user, including a Manager or Admin, can submit their own leave request.
 */
export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMyRequests = useCallback(async () => {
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
    loadMyRequests();
  }, [loadMyRequests]);

  async function handleSubmit(formValues) {
    const created = await apiClient.request('POST', '/api/leave-requests', {
      startDate: formValues.startDate,
      endDate: formValues.endDate,
      reason: formValues.reason,
    });
    setRequests((prev) => [created, ...prev]);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">My Requests</h1>
      <LeaveRequestForm onSubmit={handleSubmit} />
      <MyRequestsList requests={requests} loading={loading} error={error} />
    </div>
  );
}
