import { useEffect, useMemo, useState } from "react";
import { Plus, Search, ListTodo, FolderOpen, RefreshCw } from "lucide-react";

import { getAllProjects } from "../api/projectApi.js";

import {
  getProjectAllTasks,
  createTask,
  updateTaskById,
  deleteTaskById,
} from "../api/taskApi.js";

import TaskCard from "../components/tasks/TaskCard.jsx";
import TaskModal from "../components/tasks/TaskModal.jsx";
import DeleteTaskModal from "../components/tasks/DeleteTaskModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getProjectTasksPaginated } from "../api/taskApi.js";
import Pagination from "../components/common/Pagination.jsx";
import { useSocket } from "../context/SocketContext.jsx";

const Tasks = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [tasks, setTasks] = useState([]);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // Load projects for the project selector
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        setError("");

        const response = await getAllProjects();
        const projectList = response.data || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProjectId(projectList[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load projects.");
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  // Load tasks whenever the selected project changes
  // useEffect(() => {
  //   if (!selectedProjectId) {
  //     setTasks([]);
  //     return;
  //   }

  //   let isCurrentRequest = true;

  //   const fetchTasks = async () => {
  //     try {
  //       setLoadingTasks(true);
  //       setError("");
  //       setTasks([]);

  //       const response = await getProjectAllTasks(selectedProjectId);

  //       if (isCurrentRequest) {
  //         setTasks(response.data || []);
  //       }
  //     } catch (err) {
  //       if (isCurrentRequest) {
  //         setError(err.response?.data?.message || "Failed to load tasks.");
  //       }
  //     } finally {
  //       if (isCurrentRequest) {
  //         setLoadingTasks(false);
  //       }
  //     }
  //   };

  //   fetchTasks();

  //   // Prevent an older request from updating a newly selected project
  //   return () => {
  //     isCurrentRequest = false;
  //   };
  // }, [selectedProjectId, refreshKey]);

  const fetchTasks = async () => {
    if (!selectedProjectId) {
      setTasks([]);
      setPagination(null);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getProjectTasksPaginated(selectedProjectId, {
        search,
        status,
        priority,
        page,
        limit: 5,
      });

      setTasks(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [selectedProjectId, search, status, priority, page, refreshKey]);

  // Listen for real-time task updates
  useEffect(() => {
    if (!socket || !selectedProjectId) return;

    // Refresh tasks when an event belongs to the selected project
    const handleTaskChange = (data) => {
      if (data?.projectId === selectedProjectId) {
        console.log("Real-time task update received:", data);

        setRefreshKey((prev) => prev + 1);
      }
    };

    // Join project room
    const joinProjectRoom = () => {
      socket.emit(
        "project:join",
        { projectId: selectedProjectId },
        (response) => {
          if (response?.success) {
            console.log("Joined project room:", selectedProjectId);
          } else {
            console.error("Failed to join project room:", response?.message);
          }
        },
      );
    };

    // Listen for task events
    socket.on("task:created", handleTaskChange);
    socket.on("task:updated", handleTaskChange);
    socket.on("task:deleted", handleTaskChange);

    // Join immediately if connected
    if (socket.connected) {
      joinProjectRoom();
    }

    // Rejoin after reconnection
    socket.on("connect", joinProjectRoom);

    // Cleanup
    return () => {
      socket.off("task:created", handleTaskChange);
      socket.off("task:updated", handleTaskChange);
      socket.off("task:deleted", handleTaskChange);
      socket.off("connect", joinProjectRoom);

      if (socket.connected) {
        socket.emit("project:leave", {
          projectId: selectedProjectId,
        });
      }
    };
  }, [socket, selectedProjectId]);

  // Search and status filtering
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = `${task.title} ${task.description || ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, search, statusFilter]);

  // Get currently selected project
  const selectedProject = projects.find(
    (project) => project._id === selectedProjectId,
  );

  // Open create task modal
  const handleCreateClick = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  // Open edit task modal
  const handleEditClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Create or update task
  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setError("");

      if (selectedTask) {
        await updateTaskById(selectedTask._id, formData);
      } else {
        await createTask(selectedProjectId, formData);
      }

      setIsModalOpen(false);
      setSelectedTask(null);

      // Fetch the latest populated task records
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete task
  const handleDelete = async () => {
    if (!taskToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await deleteTaskById(taskToDelete._id);

      setTasks((prev) => prev.filter((task) => task._id !== taskToDelete._id));

      setTaskToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organize, assign and track your project tasks.
          </p>
        </div>

        <button
          onClick={handleCreateClick}
          disabled={!selectedProjectId || loadingProjects}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={19} />
          Create Task
        </button>
      </div>

      {/* Project selector */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
          <FolderOpen size={17} />
          Select Project
        </label>

        {loadingProjects ? (
          <p className="text-sm text-gray-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div>
            <p className="text-sm text-gray-500">
              You don't have any projects yet. Create a project before adding
              tasks.
            </p>

            <a
              href="/projects"
              className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
            >
              Go to Projects
            </a>
          </div>
        ) : (
          <select
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              setSearch("");
              setStatusFilter("all");
            }}
            className="w-full max-w-md rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>

          <button
            onClick={() => setError("")}
            className="shrink-0 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Task filters */}
      {selectedProjectId && (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Task count */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">
                {selectedProject?.name || "Project Tasks"}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {filteredTasks.length} of {tasks.length} tasks
              </p>
            </div>

            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
              title="Refresh tasks"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Task list */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

              <p className="mt-4 text-sm text-gray-500">Loading tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <ListTodo size={26} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                {search || statusFilter !== "all"
                  ? "No matching tasks"
                  : "No tasks yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                {search || statusFilter !== "all"
                  ? "Try changing your search or status filter."
                  : "Create your first task for this project."}
              </p>

              {!search && statusFilter === "all" && (
                <button
                  onClick={handleCreateClick}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Create Task
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={handleEditClick}
                    onDelete={setTaskToDelete}
                  />
                ))}
              </div>
              <div className="flex justify-end">
                <Pagination pagination={pagination} onPageChange={setPage} />
              </div>
            </div>
          )}
        </>
      )}

      {/* Create/Edit modal */}
      <TaskModal
        isOpen={isModalOpen}
        task={selectedTask}
        project={selectedProject}
        onClose={() => {
          if (submitting) return;

          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
        currentUserId={user?._id}
      />

      {/* Delete confirmation */}
      <DeleteTaskModal
        task={taskToDelete}
        onClose={() => {
          if (!deleting) setTaskToDelete(null);
        }}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </div>
  );
};

export default Tasks;
