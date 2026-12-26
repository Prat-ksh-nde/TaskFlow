
const express = require("express");

const {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    getTaskStats
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// All task routes require authentication
router.use(protect);

router.get("/stats", getTaskStats);
router.post("/", createTask);
router.get("/", getTasks);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
