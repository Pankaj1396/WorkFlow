import { X } from "lucide-react";
import TaskForm from "./TaskForm.jsx";
import TaskComments from "./TaskComments.jsx";

const TaskModal = ({
  isOpen,
  task,
  project,
  onClose,
  onSubmit,
  submitting,
  currentUserId,
}) => {
  if (!isOpen) return null;

  const isEditing = Boolean(task);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? "Edit Task" : "Create Task"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {isEditing
                ? "Update the task details."
                : `Add a task to ${project?.name}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <TaskForm
          initialData={task}
          project={project}
          onSubmit={onSubmit}
          onCancel={onClose}
          submitting={submitting}
        />

        {task?._id && (
          <div className="mt-6 border-t border-gray-200 pt-5">
            <TaskComments
              taskId={task._id}
              currentUserId={currentUserId}
              projectOwnerId={project?.owner?._id || project?.owner}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskModal;
