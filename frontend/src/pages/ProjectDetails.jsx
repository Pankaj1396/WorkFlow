import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FolderKanban } from "lucide-react";

import { getProjectById } from "../api/projectApi.js";
import { useSocket } from "../context/SocketContext.jsx";

const ProjectDetails = () => {
  const { projectId } = useParams();
  const { socket } = useSocket();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch project details
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProjectById(projectId);
        setProject(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load project details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  // Join project Socket.IO room
  useEffect(() => {
    if (!socket || !projectId) return;

    const joinProjectRoom = () => {
      socket.emit("project:join", { projectId }, (response) => {
        if (response?.success) {
          console.log("Joined project room:", projectId);
        } else {
          console.error("Failed to join project room:", response?.message);
        }
      });
    };

    // Join immediately if socket is already connected
    if (socket.connected) {
      joinProjectRoom();
    }

    // Rejoin after reconnection
    socket.on("connect", joinProjectRoom);

    return () => {
      socket.off("connect", joinProjectRoom);

      if (socket.connected) {
        socket.emit("project:leave", { projectId });
      }
    };
  }, [socket, projectId]);

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading project details...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error || "Project not found."}</p>

        <Link to="/projects" className="text-blue-600 hover:underline">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <FolderKanban size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>

            <span className="text-sm capitalize text-gray-500">
              {project.status}
            </span>
          </div>
        </div>

        <p className="mt-5 text-gray-600">
          {project.description || "No description provided."}
        </p>

        <div className="mt-6 border-t border-gray-100 pt-5">
          <h2 className="font-semibold text-gray-900">Project Information</h2>

          <p className="mt-2 text-sm text-gray-600">
            Owner: {project.owner?.name || "Unknown"}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            Team Members: {project.members?.length || 0}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            Created: {new Date(project.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
