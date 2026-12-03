import { CalendarDays, Pencil, Trash2, UserRound } from "lucide-react";

const TaskCard = ({ task, onEdit, onDelete }) => {
  const priorityStyles = {
    low: "bg-green-50 text-green-700",
    medium: "bg-yellow-50 text-yellow-700",
    high: "bg-red-50 text-red-700",
  };

  const statusStyles = {
    todo: "bg-gray-100 text-gray-700",
    "in-progress": "bg-blue-50 text-blue-700",
    completed: "bg-green-50 text-green-700",
  };

  const formatStatus = (status) => {
    if (status === "todo") return "To Do";
    if (status === "in-progress") return "In Progress";
    return "Completed";
  };

  const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            statusStyles[task.status]
          }`}
        >
          {formatStatus(task.status)}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
            priorityStyles[task.priority]
          }`}
        >
          {task.priority} priority
        </span>
      </div>

      <h3 className="mt-4 font-semibold text-gray-900">{task.title}</h3>

      <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
        {task.description || "No description provided."}
      </p>

      <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <UserRound size={15} />

          {task.assignedTo?.name || "Unassigned"}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <CalendarDays size={15} />

          {formatDate(task.dueDate)}
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
        <button
          onClick={() => onEdit(task)}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          onClick={() => onDelete(task)}
          className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
