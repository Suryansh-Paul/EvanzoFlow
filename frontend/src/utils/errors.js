// Normalises Axios errors from the Spring backend (ErrorResponse JSON, plain strings, network failures).
export function parseApiError(err) {
  if (!err) return { message: 'Something went wrong.', status: 0, fieldErrors: {} };
  if (err.code === 'ECONNABORTED') {
    return { message: 'The request timed out. Please try again.', status: 0, fieldErrors: {}, network: true };
  }
  if (!err.response) {
    return {
      message: "We couldn't reach the server. Check your connection and that the API is running.",
      status: 0,
      fieldErrors: {},
      network: true,
    };
  }

  const { status, data } = err.response;
  const fieldErrors = {};
  let message;

  if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) {
    message = data;
  } else if (data && typeof data === 'object') {
    if (Array.isArray(data.validationErrors)) {
      data.validationErrors.forEach((v) => {
        if (v?.field) fieldErrors[v.field] = v.message;
      });
    }
    message = data.message;
  }

  if (!message || (status >= 500 && message === 'An unexpected error occurred')) {
    message =
      {
        400: 'Some of the information looks invalid.',
        401: 'Your session has expired. Please sign in again.',
        403: "You don't have permission to do that.",
        404: "We couldn't find what you were looking for.",
        409: 'That conflicts with something that already exists.',
        422: 'Some of the information could not be processed.',
      }[status] || (status >= 500 ? 'The server ran into a problem. Please try again in a moment.' : 'Something went wrong.');
  }

  return { message, status, fieldErrors, network: false };
}

export function errorMessage(err) {
  return parseApiError(err).message;
}
