import { useEffect, useMemo, useState } from "react";
import { Plus, Search, FolderKanban } from "lucide-react";

import {
  getAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../api/projectApi.js";

import ProjectCard from "../components/projects/ProjectCard.jsx";
import ProjectModal from "../components/projects/ProjectModal.jsx";
import DeleteProjectModal from "../components/projects/DeleteProjectModal.jsx";
import { getProjectsPaginated } from "../api/projectApi.js";
import Pagination from "../components/common/Pagination.jsx";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  // Fetch projects from backend
  // const fetchProjects = async () => {
  //   try {
  //     setLoading(true);
  //     setError("");

  //     const response = await getAllProjects();

  //     setProjects(response.data || []);
  //   } catch (err) {
  //     setError(err.response?.data?.message || "Failed to load projects.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   fetchProjects();
  // }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProjectsPaginated({
        search,
        status,
        page,
        limit: 6,
      });

      setProjects(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [search, status, page]);

  // Search projects by name or description
  const filteredProjects = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return projects;

    return projects.filter((project) =>
      `${project.name} ${project.description || ""}`
        .toLowerCase()
        .includes(searchValue),
    );
  }, [projects, search]);

  // Open create modal
  const handleCreateClick = () => {
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleEditClick = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  // Create or update project
  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setError("");

      if (selectedProject) {
        const response = await updateProject(selectedProject._id, formData);

        const updatedProject = response.data;

        setProjects((prev) =>
          prev.map((project) =>
            project._id === updatedProject._id ? updatedProject : project,
          ),
        );
      } else {
        const response = await createProject(formData);

        setProjects((prev) => [response.data, ...prev]);
      }

      setIsModalOpen(false);
      setSelectedProject(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save project.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete project
  const handleDelete = async () => {
    if (!projectToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await deleteProject(projectToDelete._id);

      setProjects((prev) =>
        prev.filter((project) => project._id !== projectToDelete._id),
      );

      setProjectToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create, organize and manage your projects.
          </p>
        </div>

        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Create Project
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md flex space-x-2">
        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search projects..."
          className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 px-4 py-2"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>

          <button onClick={() => setError("")} className="font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-4 text-sm text-gray-500">Loading projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <FolderKanban size={26} />
          </div>

          <h3 className="mt-5 text-lg font-semibold text-gray-900">
            {search ? "No projects found" : "No projects yet"}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            {search
              ? "Try another search term."
              : "Create your first project to start organizing your work."}
          </p>

          {!search && (
            <button
              onClick={handleCreateClick}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Create Project
            </button>
          )}
        </div>
      ) : (
        /* Project cards */
        <>
          <p className="text-sm text-gray-500">
            Showing {filteredProjects.length}{" "}
            {filteredProjects.length === 1 ? "project" : "projects"}
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={handleEditClick}
                onDelete={setProjectToDelete}
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Create/Edit modal */}
      <ProjectModal
        isOpen={isModalOpen}
        project={selectedProject}
        onClose={() => {
          if (submitting) return;
          setIsModalOpen(false);
          setSelectedProject(null);
        }}
        onSubmit={handleSubmit}
        submitting={submitting}
      />

      {/* Delete confirmation */}
      <DeleteProjectModal
        project={projectToDelete}
        onClose={() => {
          if (!deleting) setProjectToDelete(null);
        }}
        onConfirm={handleDelete}
        deleting={deleting}
      />
    </div>
  );
};

export default Projects;
