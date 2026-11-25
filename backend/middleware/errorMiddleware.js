export class HttpError extends Error {
  constructor(statusCode, message, code = 'REQUEST_ERROR', details = null) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `API endpoint ${req.method} ${req.originalUrl} not found.`,
    },
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON payload
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains malformed JSON.',
      },
    });
  }

  // Request entity too large
  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the maximum allowed size.',
      },
    });
  }

  // Explicit application / validation errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code || 'REQUEST_ERROR',
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // PostgreSQL error codes
  if (err.code) {
    if (err.code === '22P02') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT_SYNTAX',
          message: 'Invalid identifier or input format.',
        },
      });
    }

    if (err.code === '23514' || err.code === '23502') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'CONSTRAINT_VIOLATION',
          message: 'Submitted task data violates field constraints.',
        },
      });
    }

    if (
      err.code === 'ECONNREFUSED' ||
      err.code === 'ENOTFOUND' ||
      err.code === 'ETIMEDOUT' ||
      err.code === '28P01' ||
      err.code === '3D000' ||
      err.code === 'XX000'
    ) {
      console.error('Database connectivity error:', err.code, err.message);
      if (err.code === 'ENOTFOUND' && err.hostname === 'base') {
        return res.status(503).json({
          success: false,
          error: {
            code: 'INVALID_DATABASE_URL',
            message: 'DATABASE_URL is not a valid PostgreSQL connection string. Ensure it starts with postgresql:// and includes a valid host.',
          },
        });
      }
      return res.status(503).json({
        success: false,
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Unable to connect to the PostgreSQL database. Verify DATABASE_URL and database availability.',
        },
      });
    }
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal server error occurred.',
    },
  });
}
