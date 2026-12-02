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

export const isApiError = (error: unknown, status?: number): error is ApiError =>
  error instanceof ApiError && (status === undefined || error.status === status);

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
};

/** Parses a backend response or throws ApiError with its status and body. */
export const readResponse = async <TResponse>(response: Response): Promise<TResponse> => {
  const body = await parseBody(response);
  if (!response.ok) throw new ApiError(response.status, response.statusText, body);
  return body as TResponse;
};

export const withJsonHeaders = (init?: RequestInit): Headers => {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  return headers;
};
