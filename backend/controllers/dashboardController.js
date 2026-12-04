import Project from "../models/Project.js";
import Task from "../models/Task.js";

export const getDashboardStats = async (req, res) => {
  const userId = req?.user?.id;

  // Find projects owned by or assigned to this user as a member
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  }).select("_id name status owner members createdAt");

  const projectIds = projects.map((project) => project._id);

  // Project statistics
  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "active",
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === "completed",
  ).length;

  const archivedProjects = projects.filter(
    (project) => project.status === "archived",
  ).length;

  // Only include tasks belonging to projects the user can access
  const taskFilter = {
    project: { $in: projectIds },
  };

  const totalTasks = await Task.countDocuments(taskFilter);

  const taskStats = await Task.aggregate([
    { $match: taskFilter },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const priorityStats = await Task.aggregate([
    { $match: taskFilter },
    {
      $group: {
        _id: "$priority",
        count: { $sum: 1 },
      },
    },
  ]);

  const completedTasks = await Task.countDocuments({
    ...taskFilter,
    status: "completed",
  });

  const todoTasks = await Task.countDocuments({
    ...taskFilter,
    status: "todo",
  });

  const inProgressTasks = await Task.countDocuments({
    ...taskFilter,
    status: "in-progress",
  });

  // Overdue tasks: not completed and due date is in the past
  const overdueTasks = await Task.countDocuments({
    ...taskFilter,
    status: { $ne: "completed" },
    dueDate: { $lt: new Date(), $ne: null },
  });

  // Recent tasks
  const recentTasks = await Task.find(taskFilter)
    .populate("project", "name")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name")
    .sort({ createdAt: -1 })
    .limit(5);

  return res.status(200).json({
    success: true,
    data: {
      projects: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        archived: archivedProjects,
      },
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        todo: todoTasks,
        inProgress: inProgressTasks,
        overdue: overdueTasks,
      },
      taskStatus: taskStats,
      taskPriority: priorityStats,
      recentTasks,
    },
  });
};
