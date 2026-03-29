const User = require("../models/User");

const findById = (id) => User.findById(id);
const findByEmail = (email) => User.findOne({ email }).select('+password');

const createUser = (data) => User.create(data);

const updateUser = (id, data) =>
  User.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const getAllUsers = async ({ role, page = 1, limit = 10 }) => {
  const filter = role ? { role } : {};
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const deleteUser = (id) => User.findByIdAndDelete(id);

module.exports = { findById, findByEmail, createUser, updateUser, getAllUsers, deleteUser };