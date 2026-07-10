import ApiError from '../utils/ApiError.js';

/**
 * Validates { body, query, params } against a zod schema.
 * Parsed (typed/coerced) data is stored on req.data.
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.slice(1).join('.'),
        message: issue.message,
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }

    req.data = result.data;
    next();
  };
}
