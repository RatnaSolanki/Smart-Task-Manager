const Task = require("../models/Task");

const createTask = (data) => Task.create(data);

const getTask = (filter) => Task.findOne(filter).populate("owner", "name email");

const getTasks = async ({ filter, page = 1, limit = 10, sort = { createdAt: -1 } }) => {
  const skip = (page - 1) * limit;
  const [tasks, total] = await Promise.all([
    Task.find(filter).populate("owner", "name email").sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);
  return { tasks, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const updateTask = (filter, data) =>
  Task.findOneAndUpdate(filter, data, { new: true, runValidators: true });

const softDeleteTask = (filter) =>
  Task.findOneAndUpdate(filter, { isDeleted: true }, { new: true });

const getStats = () =>
  Promise.all([
    Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Task.aggregate([{ $group: { _id: "$priority", count: { $sum: 1 } } }]),
    Task.countDocuments(),
  ]);

module.exports = { createTask, getTask, getTasks, updateTask, softDeleteTask, getStats };