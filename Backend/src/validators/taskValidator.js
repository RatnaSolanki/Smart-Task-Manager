const { body, param, query } = require("express-validator");

const taskBodyRules = [
  body("title").trim().isLength({ min: 3, max: 100 }).withMessage("Title 3–100 chars"),
  body("description").optional().trim().isLength({ max: 1000 }),
  body("status").optional().isIn(["todo", "in_progress", "done"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("dueDate").optional().isISO8601().withMessage("Invalid date"),
];

const mongoIdParam = [param("id").isMongoId().withMessage("Invalid ID")];

const listQueryRules = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  query("status").optional().isIn(["todo", "in_progress", "done"]),
  query("priority").optional().isIn(["low", "medium", "high"]),
];

module.exports = { taskBodyRules, mongoIdParam, listQueryRules };