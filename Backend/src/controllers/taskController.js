const taskService = require("../services/taskService");
const { emitTaskUpdate } = require("../services/socketService");
const { sendSuccess, sendError, sendPaginated } = require("../utils/response");
const { tasksToCSV } = require("../utils/exportUtils");
const logger = require("../utils/logger");

exports.createTask = async (req, res) => {
  const task = await taskService.createTask({ ...req.body, owner: req.user._id });
  emitTaskUpdate(req.user._id, task);
  logger.info(`Task created: ${task._id}`);
  sendSuccess(res, { task }, "Task created", 201);
};

exports.getTasks = async (req, res) => {
  const { status, priority, search, page = 1, limit = 10, sortBy = "createdAt", order = "desc" } = req.query;
  const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.$or = [
    { title: { $regex: search, $options: "i" } },
    { description: { $regex: search, $options: "i" } },
  ];

  const sort = { [sortBy]: order === "asc" ? 1 : -1 };
  const result = await taskService.getTasks({ filter, page: +page, limit: Math.min(+limit, 50), sort });
  sendPaginated(res, result.tasks, {
    total: result.total, page: result.page, limit: result.limit,
    totalPages: result.totalPages, hasNextPage: result.page < result.totalPages,
  });
};

exports.getTask = async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await taskService.getTask(filter);
  if (!task) return sendError(res, "Task not found", 404);
  sendSuccess(res, { task });
};

exports.updateTask = async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await taskService.updateTask(filter, req.body);
  if (!task) return sendError(res, "Task not found or unauthorized", 404);
  emitTaskUpdate(req.user._id, task);
  sendSuccess(res, { task }, "Task updated");
};

exports.deleteTask = async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const task = await taskService.softDeleteTask(filter);
  if (!task) return sendError(res, "Task not found or unauthorized", 404);
  sendSuccess(res, null, "Task deleted");
};

exports.getStats = async (req, res) => {
  const [byStatus, byPriority, total] = await taskService.getStats();
  sendSuccess(res, { total, byStatus, byPriority });
};

exports.exportCSV = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
  const { tasks } = await taskService.getTasks({ filter, limit: 1000 });
  const csv = tasksToCSV(tasks.map((t) => t.toObject()));
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=tasks.csv");
  res.send(csv);
};