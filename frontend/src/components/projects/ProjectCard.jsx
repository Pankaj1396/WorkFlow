import { FolderKanban, Pencil, Trash2, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const statusStyles = {
    active: "bg-green-50 text-green-700",
    completed: "bg-blue-50 text-blue-700",
    archived: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
          <FolderKanban size={22} />
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
            statusStyles[project.status] || statusStyles.active
          }`}
        >
          {project.status}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-gray-900">
        {project.name}
      </h3>

      <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
        {project.description || "No description provided."}
      </p>

      <div className="mt-5 flex items-center gap-2 text-xs text-gray-500">
        <CalendarDays size={15} />
        Created {new Date(project.createdAt).toLocaleDateString()}
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
        <button
          onClick={() => navigate(`/projects/${project._id}`)}
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
        >
          View Project
        </button>
        <button
          onClick={() => onEdit(project)}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          <Pencil size={15} />
          Edit
        </button>

        <button
          onClick={() => onDelete(project)}
          className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;
