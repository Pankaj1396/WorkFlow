const statusConfig = [
  { key: "todo", label: "To Do", color: "bg-gray-400" },
  { key: "in-progress", label: "In Progress", color: "bg-blue-500" },
  { key: "completed", label: "Completed", color: "bg-green-500" },
];

const TaskStatusChart = ({ data = [] }) => {
  const counts = Object.fromEntries(data.map((item) => [item._id, item.count]));

  const total = statusConfig.reduce(
    (sum, item) => sum + (counts[item.key] || 0),
    0,
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-gray-900">Tasks by Status</h3>
      <p className="mt-1 text-sm text-gray-500">
        Distribution of your project tasks
      </p>

      <div className="mt-6 space-y-5">
        {statusConfig.map((status) => {
          const count = counts[status.key] || 0;
          const percentage = total ? (count / total) * 100 : 0;

          return (
            <div key={status.key}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${status.color}`}
                  />
                  <span className="text-sm text-gray-700">{status.label}</span>
                </div>

                <span className="text-sm font-semibold text-gray-900">
                  {count}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${status.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border-t border-gray-100 pt-4 text-sm text-gray-500">
        Total tasks: <strong className="text-gray-900">{total}</strong>
      </div>
    </div>
  );
};

export default TaskStatusChart;
