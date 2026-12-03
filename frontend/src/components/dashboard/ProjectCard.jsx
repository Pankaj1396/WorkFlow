import { FolderKanban, Users } from "lucide-react";

const ProjectCard = ({ project }) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <FolderKanban size={21} />
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            project.status === "Active"
              ? "bg-green-50 text-green-700"
              : "bg-purple-50 text-purple-700"
          }`}
        >
          {project.status}
        </span>
      </div>

      <h3 className="mt-4 font-semibold text-gray-900">{project.name}</h3>

      <p className="mt-1 text-sm text-gray-500">{project.description}</p>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-gray-500">Progress</span>
          <span className="font-semibold text-gray-700">
            {project.progress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
        <Users size={16} />
        {project.members} members
      </div>
    </div>
  );
};

export default ProjectCard;
