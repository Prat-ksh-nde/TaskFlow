const express = require("express");
const { body, param } = require("express-validator");

const {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    getTaskStats
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(protect);

// Create task validation
const createTaskValidation = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Task title is required")
        .isLength({ max: 100 })
        .withMessage("Title cannot exceed 100 characters"),

    body("description")
        .optional()
        .isString()
        .withMessage("Description must be text"),

    body("status")
        .optional()
        .isIn(["Pending", "In Progress", "Completed"])
        .withMessage("Invalid task status"),

    body("priority")
        .optional()
        .isIn(["Low", "Medium", "High"])
        .withMessage("Invalid task priority"),

    body("dueDate")
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Enter a valid due date")
];

// Update task validation
const updateTaskValidation = [
    param("id")
        .isMongoId()
        .withMessage("Invalid task ID"),

    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Title cannot be empty")
        .isLength({ max: 100 })
        .withMessage("Title cannot exceed 100 characters"),

    body("description")
        .optional()
        .isString()
        .withMessage("Description must be text"),

    body("status")
        .optional()
        .isIn(["Pending", "In Progress", "Completed"])
        .withMessage("Invalid task status"),

    body("priority")
        .optional()
        .isIn(["Low", "Medium", "High"])
        .withMessage("Invalid task priority"),

    body("dueDate")
        .optional({ values: "falsy" })
        .isISO8601()
        .withMessage("Enter a valid due date")
];

// Routes
router.get("/stats", getTaskStats);

router.post(
    "/",
    createTaskValidation,
    validateRequest,
    createTask
);

router.get("/", getTasks);

router.put(
    "/:id",
    updateTaskValidation,
    validateRequest,
    updateTask
);

router.delete(
    "/:id",
    param("id").isMongoId().withMessage("Invalid task ID"),
    validateRequest,
    deleteTask
);

module.exports = router;