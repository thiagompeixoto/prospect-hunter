import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runActor, waitForRun, getDatasetItems, ApifyError } from '@/lib/scraper/apify-client';

const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

beforeEach(() => {
  vi.stubEnv('APIFY_TOKEN', 'test-token');
  mockFetch.mockReset();
});

describe('runActor', () => {
  it('should start an actor and return run data', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          data: { id: 'run-123', defaultDatasetId: 'ds-456', status: 'RUNNING' },
        }),
    });

    const result = await runActor('apify/test-actor', { query: 'test' });
    expect(result.data.id).toBe('run-123');
    expect(result.data.defaultDatasetId).toBe('ds-456');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.apify.com/v2/acts/apify/test-actor/runs',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('should throw ApifyError on 401', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      text: () => Promise.resolve('Unauthorized'),
    });

    await expect(runActor('test', {})).rejects.toThrow(ApifyError);
    await expect(runActor('test', {})).rejects.toThrow('Invalid APIFY_TOKEN');
  });

  it('should throw ApifyError on 404', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      text: () => Promise.resolve('Not Found'),
    });

    await expect(runActor('nonexistent', {})).rejects.toThrow('Actor not found');
  });

  it('should throw ApifyError on 429', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: () => Promise.resolve('Too Many Requests'),
    });

    await expect(runActor('test', {})).rejects.toThrow('Rate limit');
  });
});

describe('waitForRun', () => {
  it('should return when run succeeds', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          data: { id: 'run-1', status: 'SUCCEEDED', defaultDatasetId: 'ds-1' },
        }),
    });

    const result = await waitForRun('run-1', 10_000, 100);
    expect(result.data.status).toBe('SUCCEEDED');
  });

  it('should poll until succeeded', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            data: { id: 'run-1', status: 'RUNNING', defaultDatasetId: 'ds-1' },
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            data: { id: 'run-1', status: 'SUCCEEDED', defaultDatasetId: 'ds-1' },
          }),
      });

    const result = await waitForRun('run-1', 10_000, 100);
    expect(result.data.status).toBe('SUCCEEDED');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('should throw on timeout', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          data: { id: 'run-1', status: 'RUNNING', defaultDatasetId: 'ds-1' },
        }),
    });

    await expect(waitForRun('run-1', 300, 100)).rejects.toThrow('timed out');
  });
});

describe('getDatasetItems', () => {
  it('should fetch dataset items', async () => {
    const items = [{ username: 'test1' }, { username: 'test2' }];
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(items),
    });

    const result = await getDatasetItems('ds-123');
    expect(result).toEqual(items);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.apify.com/v2/datasets/ds-123/items',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });
});
