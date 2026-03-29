const { body } = require("express-validator");

const passwordRules = body("password")
  .isLength({ min: 8 }).withMessage("Min 8 characters")
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  .withMessage("Must contain uppercase, lowercase, number, special char");

const registerValidator = [
  body("fullName").trim().isLength({ min: 2, max: 50 }).withMessage("Name 2–50 chars"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  passwordRules,
];

const loginValidator = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password required"),
];

module.exports = { registerValidator, loginValidator };