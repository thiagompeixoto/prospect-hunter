const APIFY_BASE = 'https://api.apify.com/v2';

export class ApifyError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'ApifyError';
  }
}

function getToken(): string {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new ApifyError(401, 'APIFY_TOKEN not configured');
  return token;
}

function headers(): HeadersInit {
  return {
    Authorization: `Bearer ${getToken()}`,
    'Content-Type': 'application/json',
  };
}

function handleError(status: number, body: string): never {
  const messages: Record<number, string> = {
    401: 'Invalid APIFY_TOKEN. Check your API key.',
    404: 'Actor not found. Check the actor ID.',
    429: 'Rate limit exceeded. Try again later.',
  };
  throw new ApifyError(status, messages[status] ?? `Apify API error: ${body}`);
}

export interface RunActorResponse {
  data: {
    id: string;
    defaultDatasetId: string;
    status: string;
  };
}

export interface ActorRunStatus {
  data: {
    id: string;
    status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'ABORTING' | 'ABORTED';
    defaultDatasetId: string;
  };
}

export async function runActor(
  actorId: string,
  input: Record<string, unknown>
): Promise<RunActorResponse> {
  const res = await fetch(`${APIFY_BASE}/acts/${actorId}/runs`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(input),
  });

  if (!res.ok) handleError(res.status, await res.text());
  return res.json();
}

export async function waitForRun(
  runId: string,
  timeoutMs: number = 120_000,
  pollIntervalMs: number = 3_000
): Promise<ActorRunStatus> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const res = await fetch(`${APIFY_BASE}/actor-runs/${runId}`, {
      headers: headers(),
    });

    if (!res.ok) handleError(res.status, await res.text());

    const data: ActorRunStatus = await res.json();

    if (data.data.status === 'SUCCEEDED' || data.data.status === 'FAILED') {
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new ApifyError(408, `Actor run ${runId} timed out after ${timeoutMs}ms`);
}

export async function getDatasetItems<T = unknown>(
  datasetId: string
): Promise<T[]> {
  const res = await fetch(`${APIFY_BASE}/datasets/${datasetId}/items`, {
    headers: headers(),
  });

  if (!res.ok) handleError(res.status, await res.text());
  return res.json();
}
