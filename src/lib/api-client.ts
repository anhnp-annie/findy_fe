import { env } from '@/env';

export class ApiError extends Error {
  public readonly status: number;

  public readonly body: unknown;

  constructor(status: number, message: string, body: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

export const apiClient = async <TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> => {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, { ...init, headers });
  const body = await parseBody(response);
  if (!response.ok) throw new ApiError(response.status, response.statusText, body);
  return body as TResponse;
};
