
/* responsibility */

// Builds the errors that server routes
// throw for a missing session or a missing permission.


export function createUnauthenticatedError() {
  return createError({
    statusCode: 401,
    statusMessage: 'invalid credentials',
  });
}

export function createUnauthorizedError() {
  return createError({
    statusCode: 403,
    statusMessage: 'unauthorized',
  });
}
