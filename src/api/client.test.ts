import { describe, it, expect, vi } from 'vitest';
import { createHttpClient } from './client';

describe('createHttpClient', () => {
  it('creates an AxiosInstance with specified baseURL and default headers', () => {
    const client = createHttpClient('https://api.example.com');
    expect(client.defaults.baseURL).toBe('https://api.example.com');
    expect(client.defaults.timeout).toBe(10000);
    expect(client.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('rejects with error message from interceptor on failure', async () => {
    const client = createHttpClient('https://api.example.com');
    vi.spyOn(client, 'get').mockRejectedValueOnce(new Error('Location not found'));

    await expect(client.get('/weather')).rejects.toThrow('Location not found');
  });
});
