require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Seeding...");

  await User.deleteMany({});
  await Task.deleteMany({});

  const admin = await User.create({
    name: "Admin User", email: "admin@taskflow.dev",
    password: "Admin@1234", role: "admin",
  });
  const user = await User.create({
    name: "Jane Doe", email: "user@taskflow.dev",
    password: "User@1234", role: "user",
  });

  await Task.insertMany([
    { title: "Set up CI/CD pipeline", status: "in_progress", priority: "high", owner: admin._id },
    { title: "Write API documentation", status: "todo", priority: "medium", owner: admin._id },
    { title: "Fix login bug", status: "done", priority: "high", owner: user._id },
    { title: "Design dashboard UI", status: "todo", priority: "low", owner: user._id },
    { title: "Add unit tests", status: "todo", priority: "medium", owner: user._id },
  ]);

  console.log("✅ Seeded: 2 users, 5 tasks");
  console.log("   admin@taskflow.dev / Admin@1234");
  console.log("   user@taskflow.dev  / User@1234");
  process.exit(0);
};

seed().catch((e) => { console.error(e); process.exit(1); });