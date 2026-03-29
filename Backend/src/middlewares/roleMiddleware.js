const { sendError } = require("../utils/response");

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return sendError(
      res,
      `Access denied. Requires: ${roles.join(" or ")}`,
      403
    );
  }
  next();
};

module.exports = { authorize };