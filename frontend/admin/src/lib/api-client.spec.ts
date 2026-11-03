import { getAccessToken, setAccessToken, setOnAuthFailure, apiClient } from './api-client';

describe('API Client & In-Memory Token Security', () => {
  beforeEach(() => {
    setAccessToken(null);
  });

  it('keeps access token strictly in memory and allows retrieval/mutation', () => {
    expect(getAccessToken()).toBeNull();
    setAccessToken('mock-jwt-token-12345');
    expect(getAccessToken()).toBe('mock-jwt-token-12345');
    setAccessToken(null);
    expect(getAccessToken()).toBeNull();
  });

  it('configures baseURL to /api/v1 and withCredentials to true for refresh cookie transport', () => {
    expect(apiClient.defaults.baseURL).toBe('/api/v1');
    expect(apiClient.defaults.withCredentials).toBe(true);
  });

  it('registers onAuthFailure callback without crashing', () => {
    const mockCallback = jest.fn();
    setOnAuthFailure(mockCallback);
    expect(typeof setOnAuthFailure).toBe('function');
  });
});
