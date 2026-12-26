
const Task = require("../models/Task");

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            priority,
            dueDate: dueDate || undefined,
            user: req.userId
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all tasks belonging to logged-in user
// @route   GET /api/tasks
const getTasks = async (req, res) => {
    try {
        const { status, priority, search, sort } = req.query;

        const filter = { user: req.userId };

        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        if (search) {
            filter.title = { $regex: search, $options: "i" };
        }

        let query = Task.find(filter);

        if (sort === "oldest") {
            query = query.sort({ createdAt: 1 });
        } else if (sort === "dueDate") {
            query = query.sort({ dueDate: 1 });
        } else {
            query = query.sort({ createdAt: -1 });
        }

        const tasks = await query;

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
    if (!require("mongoose").isValidObjectId(req.params.id)) {
    return res.status(400).json({
        success: false,
        message: "Invalid task ID"
    });
}
    try {
        const allowedFields = [
            "title",
            "description",
            "status",
            "priority",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.title !== undefined) {
            updates.title = updates.title.trim();

            if (!updates.title) {
                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty"
                });
            }
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            updates,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    if (!require("mongoose").isValidObjectId(req.params.id)) {
    return res.status(400).json({
        success: false,
        message: "Invalid task ID"
    });
}
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/tasks/stats
const getTaskStats = async (req, res) => {
    try {
        const stats = await Task.aggregate([
            { $match: { user: require("mongoose").Types.ObjectId.createFromHexString(req.userId) } },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    pending: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
                        }
                    },
                    inProgress: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0]
                        }
                    },
                    completed: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Completed"] }, 1, 0]
                        }
                    }
                }
            },
            { $project: { _id: 0 } }
        ]);

        res.status(200).json({
            success: true,
            stats: stats[0] || {
                total: 0,
                pending: 0,
                inProgress: 0,
                completed: 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    getTaskStats
};
