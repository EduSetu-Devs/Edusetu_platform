/**
 * Typed HTTP error shape produced by Axios on failure.
 * Kept narrow; consumers narrow unknown catch values with `toHttpError`.
 */
export interface HttpError {
  message?: string;
  response?: {
    status?: number;
    data?: { message?: string };
    headers?: Record<string, string | string[] | undefined>;
  };
}

export const toHttpError = (error: unknown): HttpError => {
  if (typeof error === 'object' && error !== null) return error as HttpError;
  if (typeof error === 'string') return { message: error };
  return {};
};

export const errorMessage = (error: unknown, fallback: string): string => {
  const httpError = toHttpError(error);
  return httpError.response?.data?.message || httpError.message || fallback;
};
