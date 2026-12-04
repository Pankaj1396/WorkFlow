
import { Link } from 'react-router-dom';

const RecentTasks = ({ tasks = [] }) => {
  const formatDate = (date) => {
    if (!date) return 'No due date';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const statusStyles = {
    todo: 'bg-gray-100 text-gray-700',
    'in-progress': 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
  };

  const statusLabels = {
    todo: 'To Do',
    'in-progress': 'In Progress',
    completed: 'Completed',
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <h3 className="font-semibold text-gray-900">Recent Tasks</h3>
          <p className="mt-1 text-sm text-gray-500">
            Latest tasks across your projects
          </p>
        </div>

        <Link
          to="/tasks"
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View all
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-500">
          No tasks available yet. Create a task to see it here.
        </div>
      ) : (
        <div className="divide-y divide-gray-100 space-y-3">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-900">
                  {task.title}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {task.project?.name || 'Project unavailable'}
                  {' · '}
                  Assigned to: {task.assignedTo?.name || 'Unassigned'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    statusStyles[task.status] ||
                    'bg-gray-100 text-gray-700'
                  }`}
                >
                  {statusLabels[task.status] || task.status}
                </span>

                <span className="text-xs text-gray-500">
                  {formatDate(task.dueDate)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentTasks;
