/**
 * Extracts a human-readable message from an RTK Query error object.
 * Matches the backend's ErrorResponse DTO: { status, error, message, validationErrors }
 */
export function extractErrorMessage(error) {
  if (!error) return 'An unknown error occurred.';

  const data = error.data;
  if (data) {
    if (data.validationErrors && Object.keys(data.validationErrors).length > 0) {
      return Object.entries(data.validationErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
    }
    if (data.message) return data.message;
  }

  if (error.status === 'FETCH_ERROR') {
    return 'Could not reach the server. Please check your connection.';
  }

  return `Request failed (status ${error.status ?? 'unknown'}).`;
}
