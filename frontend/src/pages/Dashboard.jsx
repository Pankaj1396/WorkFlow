import { FolderKanban, ListTodo, CheckCircle2, Clock3 } from "lucide-react";

import StatCard from "../components/dashboard/StatCard.jsx";
import ProjectCard from "../components/dashboard/ProjectCard.jsx";
import RecentTasks from "../components/dashboard/RecentTasks.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const projects = [
  {
    id: 1,
    name: "WorkFlow",
    description: "Project and task management application.",
    status: "Active",
    progress: 65,
    members: 4,
  },
  {
    id: 2,
    name: "Portfolio Website",
    description: "Personal developer portfolio.",
    status: "Active",
    progress: 40,
    members: 2,
  },
  {
    id: 3,
    name: "E-commerce App",
    description: "Online shopping application.",
    status: "Completed",
    progress: 100,
    members: 3,
  },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Welcome section */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Good to see you, {user?.name?.split(" ")[0] || "there"}!
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Here's an overview of your workspace and projects.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value="12"
          description="Projects in your workspace"
          icon={FolderKanban}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Total Tasks"
          value="48"
          description="Tasks across all projects"
          icon={ListTodo}
          color="bg-purple-50 text-purple-600"
        />

        <StatCard
          title="Completed Tasks"
          value="32"
          description="Tasks successfully completed"
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Pending Tasks"
          value="16"
          description="Tasks waiting for completion"
          icon={Clock3}
          color="bg-orange-50 text-orange-600"
        />
      </section>

      {/* Projects */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Projects</h2>

            <p className="mt-1 text-sm text-gray-500">
              Track the progress of your projects.
            </p>
          </div>

          <span className="text-sm font-medium text-blue-600">Sample data</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* Recent tasks */}
      <section>
        <RecentTasks />
      </section>
    </div>
  );
};

export default Dashboard;
