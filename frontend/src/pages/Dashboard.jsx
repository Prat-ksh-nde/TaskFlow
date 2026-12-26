
import { useEffect, useState } from "react";
import {
    CheckSquare,
    LayoutDashboard,
    ListTodo,
    LogOut,
    Plus,
    Search,
    Trash2,
    CheckCircle2,
    Clock,
    CircleDashed,
    AlertCircle,
    CalendarDays,
    X,
    Pencil,
    RefreshCw
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Task and dashboard states
    const [tasks, setTasks] = useState([]);

    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search, filter and sorting
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [sortBy, setSortBy] = useState("newest");

    // Modal and editing states
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: ""
    });

    // Fetch tasks and statistics
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [taskResponse, statsResponse] = await Promise.all([
                api.get("/tasks"),
                api.get("/tasks/stats")
            ]);

            setTasks(taskResponse.data.tasks);
            setStats(statsResponse.data.stats);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Reset form
    const resetForm = () => {
        setForm({
            title: "",
            description: "",
            priority: "Medium",
            dueDate: ""
        });

        setEditingTask(null);
    };

    // Open create modal
    const openCreateModal = () => {
        resetForm();
        setError("");
        setShowModal(true);
    };

    // Open edit modal
    const openEditModal = (task) => {
        setEditingTask(task);

        setForm({
            title: task.title,
            description: task.description || "",
            priority: task.priority,
            dueDate: task.dueDate
                ? task.dueDate.substring(0, 10)
                : ""
        });

        setError("");
        setShowModal(true);
    };

    // Handle form inputs
    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Create or update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.title.trim()) {
            setError("Task title is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const taskData = {
                ...form,
                title: form.title.trim(),
                dueDate: form.dueDate || undefined
            };

            if (editingTask) {
                await api.put(
                    `/tasks/${editingTask._id}`,
                    taskData
                );
            } else {
                await api.post("/tasks", taskData);
            }

            setShowModal(false);
            resetForm();

            await fetchDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save task."
            );
        } finally {
            setSaving(false);
        }
    };

    // Update task status
    const handleStatusChange = async (taskId, newStatus) => {
        try {
            setError("");

            await api.put(`/tasks/${taskId}`, {
                status: newStatus
            });

            await fetchDashboard();

        } catch (err) {
            setError("Unable to update task status.");
        }
    };

    // Delete task
    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await api.delete(`/tasks/${taskId}`);

            await fetchDashboard();

        } catch (err) {
            setError("Unable to delete task.");
        }
    };

    // Search, filter and sort tasks
    const filteredTasks = tasks
        .filter((task) => {
            const matchesSearch = task.title
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" ||
                task.status === statusFilter;

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortBy === "oldest") {
                return new Date(a.createdAt) -
                    new Date(b.createdAt);
            }

            if (sortBy === "dueDate") {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;

                return new Date(a.dueDate) -
                    new Date(b.dueDate);
            }

            return new Date(b.createdAt) -
                new Date(a.createdAt);
        });

    // Statistics cards
    const statCards = [
        {
            label: "Total Tasks",
            value: stats.total,
            icon: ListTodo,
            color: "bg-blue-100 text-blue-600"
        },
        {
            label: "Pending",
            value: stats.pending,
            icon: CircleDashed,
            color: "bg-amber-100 text-amber-600"
        },
        {
            label: "In Progress",
            value: stats.inProgress,
            icon: Clock,
            color: "bg-violet-100 text-violet-600"
        },
        {
            label: "Completed",
            value: stats.completed,
            icon: CheckCircle2,
            color: "bg-emerald-100 text-emerald-600"
        }
    ];

    const statusColors = {
        "Pending": "bg-amber-100 text-amber-700",
        "In Progress": "bg-violet-100 text-violet-700",
        "Completed": "bg-emerald-100 text-emerald-700"
    };

    const priorityColors = {
        "Low": "text-emerald-600",
        "Medium": "text-amber-600",
        "High": "text-red-600"
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col p-6 shrink-0">

                <div className="flex items-center gap-3 mb-12">
                    <CheckSquare
                        size={30}
                        className="text-blue-400"
                    />
                    <h1 className="text-2xl font-bold">
                        TaskFlow
                    </h1>
                </div>

                <p className="text-xs text-slate-400 uppercase mb-4">
                    Workspace
                </p>

                <div className="flex items-center gap-3 bg-blue-600 p-3 rounded-lg">
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </div>

                <div className="flex items-center gap-3 p-3 mt-2 text-slate-300">
                    <ListTodo size={20} />
                    <span>My Tasks</span>
                </div>

                <div className="mt-auto border-t border-slate-700 pt-5">

                    <p className="font-medium">
                        {user?.name || "User"}
                    </p>

                    <p className="text-xs text-slate-400 break-all mt-1">
                        {user?.email}
                    </p>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 text-slate-300 hover:text-white mt-5"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">

                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between mb-6 bg-slate-900 text-white p-4 rounded-xl">

                    <div className="flex items-center gap-2">
                        <CheckSquare className="text-blue-400" />
                        <span className="font-bold text-xl">
                            TaskFlow
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-sm"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

                {/* Dashboard Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <p className="text-sm text-slate-500">
                            Workspace / Dashboard
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                            Welcome back, {user?.name || "User"}!
                        </h2>

                        <p className="text-slate-500 mt-1">
                            Here's an overview of your tasks.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium shadow-sm transition"
                    >
                        <Plus size={20} />
                        Add New Task
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-5 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-center justify-between gap-3">

                        <span>{error}</span>

                        <button onClick={() => setError("")}>
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                key={card.label}
                                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm"
                            >
                                <div className="flex items-center justify-between">

                                    <p className="text-sm text-slate-500">
                                        {card.label}
                                    </p>

                                    <div className={`p-3 rounded-xl ${card.color}`}>
                                        <Icon size={22} />
                                    </div>
                                </div>

                                <h3 className="text-3xl font-bold text-slate-800 mt-4">
                                    {card.value}
                                </h3>
                            </div>
                        );
                    })}
                </div>

                {/* Task Section */}
                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm">

                    {/* Task Header */}
                    <div className="p-5 md:p-6 border-b border-slate-200">

                        <div className="flex flex-col gap-4">

                            <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                    My Tasks
                                </h3>

                                <p className="text-sm text-slate-500 mt-1">
                                    Manage and track your daily work.
                                </p>
                            </div>

                            {/* Search, Filter and Sort */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="absolute left-3 top-3 text-slate-400"
                                    />

                                    <input
                                        type="text"
                                        placeholder="Search tasks..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 w-full outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                <select
                                    value={sortBy}
                                    onChange={(e) =>
                                        setSortBy(e.target.value)
                                    }
                                    className="border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="dueDate">Due Date</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Task List */}
                    <div className="p-5 md:p-6">

                        {loading ? (
                            <div className="text-center py-12 text-slate-500">
                                <RefreshCw
                                    className="animate-spin mx-auto mb-3"
                                    size={25}
                                />
                                Loading tasks...
                            </div>
                        ) : filteredTasks.length === 0 ? (
                            <div className="text-center py-14">

                                <div className="bg-blue-50 rounded-full p-5 inline-block mb-4">
                                    <ListTodo
                                        size={35}
                                        className="text-blue-600"
                                    />
                                </div>

                                <h4 className="text-lg font-semibold text-slate-800">
                                    No tasks found
                                </h4>

                                <p className="text-slate-500 mt-2">
                                    Add a task or change your search filters.
                                </p>

                                <button
                                    onClick={openCreateModal}
                                    className="mt-5 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700"
                                >
                                    Create Your First Task
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">

                                {filteredTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition"
                                    >
                                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                                            {/* Task Information */}
                                            <div className="min-w-0">

                                                <h4 className={`font-semibold text-slate-800 break-words ${
                                                    task.status === "Completed"
                                                        ? "line-through text-slate-400"
                                                        : ""
                                                }`}>
                                                    {task.title}
                                                </h4>

                                                <p className="text-sm text-slate-500 mt-1 break-words">
                                                    {task.description ||
                                                        "No description provided"}
                                                </p>

                                                <div className="flex flex-wrap items-center gap-3 mt-3">

                                                    <span className={`text-xs font-semibold ${priorityColors[task.priority]}`}>
                                                        <AlertCircle
                                                            size={13}
                                                            className="inline mr-1"
                                                        />
                                                        {task.priority} Priority
                                                    </span>

                                                    {task.dueDate && (
                                                        <span className="text-xs text-slate-500">
                                                            <CalendarDays
                                                                size={13}
                                                                className="inline mr-1"
                                                            />
                                                            {new Date(
                                                                task.dueDate
                                                            ).toLocaleDateString()}
                                                        </span>
                                                    )}

                                                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[task.status]}`}>
                                                        {task.status}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Task Actions */}
                                            <div className="flex items-center gap-2 flex-wrap">

                                                <select
                                                    value={task.status}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            task._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="border border-slate-200 rounded-lg px-2 py-2 text-sm"
                                                >
                                                    <option value="Pending">
                                                        Pending
                                                    </option>

                                                    <option value="In Progress">
                                                        In Progress
                                                    </option>

                                                    <option value="Completed">
                                                        Completed
                                                    </option>
                                                </select>

                                                <button
                                                    onClick={() =>
                                                        openEditModal(task)
                                                    }
                                                    className="flex items-center gap-1 px-3 py-2 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg"
                                                    title="Edit task"
                                                >
                                                    <Pencil size={16} />
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleDeleteTask(task._id)
                                                    }
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                    title="Delete task"
                                                >
                                                    <Trash2 size={19} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Footer */}
                <p className="text-center text-xs text-slate-400 mt-8">
                    TaskFlow © 2026. Stay organized, stay productive.
                </p>
            </main>

            {/* Create / Edit Task Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">

                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex items-center justify-between mb-6">

                            <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                    {editingTask
                                        ? "Edit Task"
                                        : "Create New Task"}
                                </h3>

                                <p className="text-sm text-slate-500 mt-1">
                                    {editingTask
                                        ? "Update your task details."
                                        : "Enter your task details."}
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="text-slate-500 hover:text-slate-800"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4"
                        >

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Task Title *
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    required
                                    maxLength={100}
                                    value={form.title}
                                    onChange={handleFormChange}
                                    placeholder="Enter task title"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    rows="3"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    placeholder="Describe your task..."
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Priority and Due Date */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Priority
                                    </label>

                                    <select
                                        name="priority"
                                        value={form.priority}
                                        onChange={handleFormChange}
                                        className="w-full border border-slate-200 rounded-lg px-4 py-3"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Due Date
                                    </label>

                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={form.dueDate}
                                        onChange={handleFormChange}
                                        className="w-full border border-slate-200 rounded-lg px-3 py-3"
                                    />
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    disabled={saving}
                                    className="flex-1 border border-slate-200 py-3 rounded-lg font-medium hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                            ? "Save Changes"
                                            : "Create Task"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
