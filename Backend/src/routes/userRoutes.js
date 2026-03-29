const router = require("express").Router();
const ctrl = require("../controllers/userController");
const { authenticate } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");
const { validate } = require("../middlewares/validationMiddleware");
const { param, body } = require("express-validator");

router.use(authenticate, authorize("admin"));

router.get("/", ctrl.getAllUsers);
router.get("/:id", [param("id").isMongoId()], validate, ctrl.getUser);
router.patch("/:id/role", [param("id").isMongoId(), body("role").isIn(["user","admin"])], validate, ctrl.updateRole);
router.patch("/:id/status", [param("id").isMongoId()], validate, ctrl.toggleStatus);
router.delete("/:id", [param("id").isMongoId()], validate, ctrl.deleteUser);

module.exports = router;