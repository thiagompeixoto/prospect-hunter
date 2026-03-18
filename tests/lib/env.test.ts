import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('env validation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should validate required env vars are present', async () => {
    vi.stubEnv('APIFY_TOKEN', 'test-token');
    vi.stubEnv('GEMINI_API_KEY', 'test-key');

    const { env } = await import('@/lib/env');
    expect(env.APIFY_TOKEN).toBe('test-token');
    expect(env.GEMINI_API_KEY).toBe('test-key');
  });

  it('should throw when APIFY_TOKEN is missing', async () => {
    vi.stubEnv('APIFY_TOKEN', '');
    vi.stubEnv('GEMINI_API_KEY', 'test-key');

    await expect(import('@/lib/env')).rejects.toThrow();
  });

  it('should throw when GEMINI_API_KEY is missing', async () => {
    vi.stubEnv('APIFY_TOKEN', 'test-token');
    vi.stubEnv('GEMINI_API_KEY', '');

    await expect(import('@/lib/env')).rejects.toThrow();
  });

  it('should allow optional BLOB_READ_WRITE_TOKEN', async () => {
    vi.stubEnv('APIFY_TOKEN', 'test-token');
    vi.stubEnv('GEMINI_API_KEY', 'test-key');

    const { env } = await import('@/lib/env');
    expect(env.BLOB_READ_WRITE_TOKEN).toBeUndefined();
  });
});
