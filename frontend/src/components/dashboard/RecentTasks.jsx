const tasks = [
  {
    id: 1,
    title: 'Create login page UI',
    project: 'WorkFlow',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 2,
    title: 'Implement project APIs',
    project: 'WorkFlow',
    priority: 'High',
    status: 'Completed',
  },
  {
    id: 3,
    title: 'Design dashboard layout',
    project: 'WorkFlow',
    priority: 'Medium',
    status: 'In Progress',
  },
  {
    id: 4,
    title: 'Create registration page',
    project: 'WorkFlow',
    priority: 'Low',
    status: 'To Do',
  },
];

const RecentTasks = () => {
  const priorityStyles = {
    High: 'bg-red-50 text-red-600',
    Medium: 'bg-yellow-50 text-yellow-700',
    Low: 'bg-green-50 text-green-700',
  };

  const statusStyles = {
    'Completed': 'bg-green-50 text-green-700',
    'In Progress': 'bg-blue-50 text-blue-700',
    'To Do': 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 px-5 py-4">
        <h3 className="font-semibold text-gray-900">
          Recent Tasks
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          A quick look at your latest tasks
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-3 font-medium">Task</th>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-5 py-3 font-medium">Priority</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-gray-50">
                <td className="px-5 py-4 font-medium text-gray-800">
                  {task.title}
                </td>

                <td className="px-5 py-4 text-gray-500">
                  {task.project}
                </td>

                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}>
                    {task.priority}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}>
                    {task.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentTasks;