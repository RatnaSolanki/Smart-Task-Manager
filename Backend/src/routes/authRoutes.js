const router = require("express").Router();
const ctrl = require("../controllers/authController");
const { authenticate } = require("../middlewares/authMiddleware");
const { validate } = require("../middlewares/validationMiddleware");
const { registerValidator, loginValidator } = require("../validators/authValidator");
const { body } = require("express-validator");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

router.post("/register", registerValidator, validate, ctrl.register);
router.post("/login", loginValidator, validate, ctrl.login);
router.post("/refresh", [body("refreshToken").notEmpty()], validate, ctrl.refresh);
router.post("/logout", authenticate, ctrl.logout);
router.get("/me", authenticate, ctrl.getMe);

module.exports = router;