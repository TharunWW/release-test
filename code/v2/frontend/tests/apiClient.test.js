import apiClient from '../src/api/apiClient';

describe('apiClient', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn();
  });

  it('attaches the Authorization header when a token is stored', async () => {
    apiClient.setToken('test-token');
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ tasks: [] }),
    });

    await apiClient.get('/api/tasks');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/tasks'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      })
    );
  });

  it('throws a normalized error with the backend message on failure', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Invalid or expired token' } }),
    });

    await expect(apiClient.get('/api/tasks')).rejects.toThrow('Invalid or expired token');
  });

  it('returns null for 204 No Content responses', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, status: 204 });
    const result = await apiClient.del('/api/tasks/1');
    expect(result).toBeNull();
  });
});
