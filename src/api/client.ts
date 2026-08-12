import axios, { AxiosError, AxiosInstance } from 'axios';

export { AxiosError };

const DEFAULT_TIMEOUT = 10000; // 10 seconds timeout

/**
 * Creates an Axios HTTP client instance with base URL, timeout, and response interceptor.
 */
export function createHttpClient(baseURL: string, timeout = DEFAULT_TIMEOUT): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Extract server error messages automatically
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ message?: string }>) => {
      const message = error.response?.data?.message ?? 'An error occurred. Please try again.';
      return Promise.reject(new Error(message));
    }
  );

  return client;
}
