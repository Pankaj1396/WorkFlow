const priorityConfig = [
  { key: "high", label: "High", color: "bg-red-500" },
  { key: "medium", label: "Medium", color: "bg-yellow-500" },
  { key: "low", label: "Low", color: "bg-green-500" },
];

const TaskPriorityChart = ({ data = [] }) => {
  const counts = Object.fromEntries(data.map((item) => [item._id, item.count]));

  const total = priorityConfig.reduce(
    (sum, item) => sum + (counts[item.key] || 0),
    0,
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-gray-900">Tasks by Priority</h3>
      <p className="mt-1 text-sm text-gray-500">
        Understand your workload priorities
      </p>

      <div className="mt-6 space-y-5">
        {priorityConfig.map((priority) => {
          const count = counts[priority.key] || 0;
          const percentage = total ? (count / total) * 100 : 0;

          return (
            <div key={priority.key}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${priority.color}`}
                  />
                  <span className="text-sm text-gray-700">
                    {priority.label}
                  </span>
                </div>

                <span className="text-sm font-semibold text-gray-900">
                  {count}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${priority.color}`}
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

export default TaskPriorityChart;
