const router = require("express").Router();
const ctrl = require("../controllers/taskController");
const { authenticate } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");
const { validate } = require("../middlewares/validationMiddleware");
const { taskBodyRules, mongoIdParam, listQueryRules } = require("../validators/taskValidator");

router.use(authenticate);

router.get("/stats", authorize("admin"), ctrl.getStats);
router.get("/export", ctrl.exportCSV);
router.get("/", listQueryRules, validate, ctrl.getTasks);
router.post("/", taskBodyRules, validate, ctrl.createTask);
router.get("/:id", mongoIdParam, validate, ctrl.getTask);
router.put("/:id", [...mongoIdParam, ...taskBodyRules.map(r => r.optional())], validate, ctrl.updateTask);
router.delete("/:id", mongoIdParam, validate, ctrl.deleteTask);

module.exports = router;