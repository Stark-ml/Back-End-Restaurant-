const AppError = require('../utils/AppError');

/**
 * Returns middleware that validates req.body against a Zod schema.
 * On failure, it collects all issues and returns a 422 with a descriptive message.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const messages = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    return next(new AppError(`Validation failed — ${messages}`, 422));
  }
  req.body = result.data; // use the parsed (and potentially coerced) data
  next();
};

module.exports = { validate };
