export interface ApiErrorPayload {
  status: string | number;
  message: string;
}

export interface ApiResponse<T> {
  timeStamp: string;
  data: T;
  error: ApiErrorPayload | null;
}

export class ApiRequestError extends Error {
  public readonly status: number | string | undefined;

  constructor(message: string, status?: number | string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}
