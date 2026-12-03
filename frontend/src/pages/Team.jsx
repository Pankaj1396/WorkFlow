import { useEffect, useState } from "react";
import { Users, UserPlus, Trash2, RefreshCw } from "lucide-react";
import { getAllProjects } from "../api/projectApi";
import {
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
} from "../api/memberApi";

const Team = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedProject = projects.find(
    (project) => project._id === selectedProjectId,
  );

  // Load projects
  useEffect(() => {
    const loadProjects = async () => {
      try {
        setLoadingProjects(true);
        setError("");

        const response = await getAllProjects();
        const projectList = response.data || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProjectId(projectList[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load projects.");
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, []);

  // Load members whenever selected project changes
  const loadMembers = async () => {
    if (!selectedProjectId) {
      setMembers([]);
      return;
    }

    try {
      setLoadingMembers(true);
      setError("");

      const response = await getProjectMembers(selectedProjectId);
      setMembers(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load team members.");
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [selectedProjectId]);

  const handleAddMember = async (event) => {
    event.preventDefault();

    if (!email.trim() || !selectedProjectId) return;

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const response = await addProjectMember(selectedProjectId, email.trim());

      setMembers((previous) => [...previous, response.data]);
      setEmail("");
      setMessage("Team member added successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add team member.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveMember = async (member) => {
    const confirmed = window.confirm(
      `Remove ${member.name} from this project?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await removeProjectMember(selectedProjectId, member._id);

      setMembers((previous) =>
        previous.filter((item) => item._id !== member._id),
      );

      setMessage(`${member.name} removed from the project.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member.");
    }
  };

  if (loadingProjects) {
    return <div className="p-6 text-gray-500">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage the people working on your projects.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMembers}
          disabled={!selectedProjectId || loadingMembers}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <Users className="mx-auto mb-3 text-gray-400" size={36} />
          <h2 className="font-semibold text-gray-800">No projects yet</h2>
          <p className="mt-1 text-sm text-gray-500">
            Create a project before adding team members.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <label
              htmlFor="team-project"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Select project
            </label>

            <select
              id="team-project"
              value={selectedProjectId}
              onChange={(event) => {
                setSelectedProjectId(event.target.value);
                setMessage("");
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 sm:max-w-md"
            >
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <UserPlus size={20} className="text-blue-600" />
              <h2 className="font-semibold text-gray-900">Add team member</h2>
            </div>

            <form
              onSubmit={handleAddMember}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter registered user's email"
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
              />

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "Adding..." : "Add member"}
              </button>
            </form>

            <p className="mt-2 text-xs text-gray-500">
              The person must already have a WorkFlow account.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="font-semibold text-gray-900">
                  {selectedProject?.name} — Team
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {members.length} team member
                  {members.length !== 1 ? "s" : ""}
                </p>
              </div>
              <Users className="text-gray-400" size={22} />
            </div>

            {loadingMembers ? (
              <p className="p-6 text-sm text-gray-500">
                Loading team members...
              </p>
            ) : members.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No team members added yet.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {members.map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                        {member.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">
                          {member.name}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member)}
                      title="Remove member"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Team;
