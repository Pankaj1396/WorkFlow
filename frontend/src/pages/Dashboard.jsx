import { useEffect, useState } from "react";
import {
  FolderKanban,
  CheckSquare,
  Clock,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { getDashboardStats } from "../api/dashboardApi";
import StatCard from "../components/dashboard/StatCard";
import TaskStatusChart from "../components/dashboard/TaskStatusChart";
import TaskPriorityChart from "../components/dashboard/TaskPriorityChart";
import RecentTasks from "../components/dashboard/RecentTasks";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardStats();
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="text-sm text-red-700">{error}</p>

        <button
          type="button"
          onClick={loadDashboard}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

          <p className="mt-1 text-sm text-gray-500">
            Here's an overview of your projects and tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Project and task statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={stats.projects.total}
          subtitle={`${stats.projects.active} active projects`}
          icon={FolderKanban}
          iconColor="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Total Tasks"
          value={stats.tasks.total}
          subtitle={`${stats.tasks.completed} completed`}
          icon={CheckSquare}
          iconColor="bg-green-50 text-green-600"
        />

        <StatCard
          title="In Progress"
          value={stats.tasks.inProgress}
          subtitle={`${stats.tasks.todo} tasks to do`}
          icon={Clock}
          iconColor="bg-yellow-50 text-yellow-600"
        />

        <StatCard
          title="Overdue Tasks"
          value={stats.tasks.overdue}
          subtitle="Tasks requiring attention"
          icon={AlertTriangle}
          iconColor="bg-red-50 text-red-600"
        />
      </div>

      {/* Project overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Active Projects</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {stats.projects.active}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Completed Projects</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {stats.projects.completed}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Archived Projects</p>
          <p className="mt-2 text-2xl font-bold text-gray-600">
            {stats.projects.archived}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TaskStatusChart data={stats.taskStatus} />
        <TaskPriorityChart data={stats.taskPriority} />
      </div>

      {/* Recent tasks */}
      <RecentTasks tasks={stats.recentTasks} />
    </div>
  );
};

export default Dashboard;
