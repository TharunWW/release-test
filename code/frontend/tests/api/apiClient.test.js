import { describe, test, expect, beforeEach, vi } from 'vitest';
import { apiClient } from '../../src/api/apiClient.js';

describe('apiClient', () => {
  beforeEach(() => {
    apiClient.setAuthToken(null);
    apiClient.setUnauthorizedHandler(null);
    global.fetch = vi.fn();
  });

  test('attaches an Authorization header when a token is set', async () => {
    apiClient.setAuthToken('abc123');
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '1' }),
    });

    await apiClient.request('GET', '/api/auth/me');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/auth/me'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer abc123' }),
      })
    );
  });

  test('parses the error envelope on a non-2xx response (FE-BR7)', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: { code: 'VALIDATION_ERROR', message: 'Bad input' } }),
    });

    await expect(apiClient.request('POST', '/api/auth/login', {})).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Bad input',
    });
  });

  test('calls the unauthorized handler on a 401 outside of login/register', async () => {
    const handler = vi.fn();
    apiClient.setUnauthorizedHandler(handler);
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: 'UNAUTHORIZED', message: 'Token expired' } }),
    });

    await expect(apiClient.request('GET', '/api/auth/me')).rejects.toThrow();
    expect(handler).toHaveBeenCalled();
  });

  test('does not call the unauthorized handler for a failed login itself', async () => {
    const handler = vi.fn();
    apiClient.setUnauthorizedHandler(handler);
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } }),
    });

    await expect(apiClient.request('POST', '/api/auth/login', {})).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });
});
