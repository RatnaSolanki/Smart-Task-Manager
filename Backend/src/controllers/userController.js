const userService = require("../services/userService");
const { sendSuccess, sendError, sendPaginated } = require("../utils/response");

exports.getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 10 } = req.query;
  const result = await userService.getAllUsers({ role, page: +page, limit: +limit });
  sendPaginated(res, result.users, {
    total: result.total, page: result.page,
    limit: result.limit, totalPages: result.totalPages,
  });
};

exports.getUser = async (req, res) => {
  const user = await userService.findById(req.params.id);
  if (!user) return sendError(res, "User not found", 404);
  sendSuccess(res, { user });
};

exports.updateRole = async (req, res) => {
  if (req.params.id === req.user._id.toString())
    return sendError(res, "Cannot change your own role", 403);
  const user = await userService.updateUser(req.params.id, { role: req.body.role });
  if (!user) return sendError(res, "User not found", 404);
  sendSuccess(res, { user }, "Role updated");
};

exports.toggleStatus = async (req, res) => {
  if (req.params.id === req.user._id.toString())
    return sendError(res, "Cannot deactivate yourself", 403);
  const found = await userService.findById(req.params.id);
  if (!found) return sendError(res, "User not found", 404);
  const user = await userService.updateUser(req.params.id, { isActive: !found.isActive });
  sendSuccess(res, { user }, `User ${user.isActive ? "activated" : "deactivated"}`);
};

exports.deleteUser = async (req, res) => {
  if (req.params.id === req.user._id.toString())
    return sendError(res, "Cannot delete yourself", 403);
  const user = await userService.deleteUser(req.params.id);
  if (!user) return sendError(res, "User not found", 404);
  sendSuccess(res, null, "User deleted");
};