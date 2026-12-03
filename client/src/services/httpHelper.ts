/**
 * Shared HTTP result adapter (SRP & DIP).
 * Normalizes Axios responses and errors into a uniform `{ success, data, status, error }` envelope.
 */

export interface ApiResult<T = unknown> {
  success: boolean;
  data?: T;
  status?: number;
  error?: string;
  message?: string;
}

type ResponseBody<T> = T | { data?: T; message?: string };

interface ResponseLike<T> {
  data?: ResponseBody<T>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const requestWithResult = async <T = unknown>(
  requestFn: () => Promise<ResponseLike<T> | undefined>,
  fallbackError = 'Request failed'
): Promise<ApiResult<T>> => {
  try {
    const response = await requestFn();
    const raw = response?.data;
    // Preserve the original `response.data.data ?? response.data` semantics.
    const data = (isRecord(raw) && raw.data !== undefined ? raw.data : raw) as T | undefined;
    const message = isRecord(raw) && typeof raw.message === 'string' ? raw.message : undefined;

    return {
      success: true,
      data,
      ...(message ? { message } : {})
    };
  } catch (error) {
    const failure = error as {
      response?: { status?: number; data?: { message?: string } };
      message?: string;
    };
    return {
      success: false,
      status: failure.response?.status,
      error: failure.response?.data?.message || failure.message || fallbackError
    };
  }
};

export const buildQueryString = (filters: Record<string, unknown> = {}): string => {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });
  const qs = queryParams.toString();
  return qs ? `?${qs}` : '';
};
