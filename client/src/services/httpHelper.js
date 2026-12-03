/**
 * Shared HTTP result adapter (SRP & DIP).
 * Normalizes Axios responses and errors into a uniform `{ success, data, status, error }` envelope.
 */
export const requestWithResult = async (requestFn, fallbackError = 'Request failed') => {
  try {
    const response = await requestFn();
    return {
      success: true,
      data: response?.data?.data ?? response?.data,
      ...(response?.data?.message ? { message: response.data.message } : {})
    };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status,
      error: error.response?.data?.message || error.message || fallbackError
    };
  }
};

export const buildQueryString = (filters = {}) => {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });
  const qs = queryParams.toString();
  return qs ? `?${qs}` : '';
};
