const logger = require("../utils/logger");
const { sendError } = require("../utils/response");

const notFound = (req, res) =>
  sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);

const errorHandler = (err, req, res, next) => {
  logger.error(err.message, { stack: err.stack });

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path, message: e.message,
    }));
    return sendError(res, "Validation failed", 422, errors);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, `${field} already exists`, 409);
  }
  if (err.name === "CastError")
    return sendError(res, `Invalid ${err.path}: ${err.value}`, 400);

  const status = err.statusCode || 500;
  sendError(res, err.message || "Internal server error", status);
};

module.exports = { notFound, errorHandler };