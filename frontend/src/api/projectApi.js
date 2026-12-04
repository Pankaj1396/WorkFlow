import api from "./axios.js";

//Get all projects
export const getAllProjects = async () => {
  const response = await api.get("/projects");
  return response.data;
};

//Get one project
export const getProjectById = async (projectId) => {
  const response = await api.get(`/projects/${projectId}`);
  return response.data;
};

//Create project
export const createProject = async (projectData) => {
  const response = await api.post(`/projects`, projectData);
  return response.data;
};

// Update project
export const updateProject = async (projectId, projectData) => {
  const response = await api.put(`/projects/${projectId}`, projectData);

  return response.data;
};

// Delete project
export const deleteProject = async (projectId) => {
  const response = await api.delete(`/projects/${projectId}`);
  return response.data;
};

export const getProjectsPaginated = async (params = {}) => {
  const response = await api.get("/projects", { params });
  return response.data;
};
