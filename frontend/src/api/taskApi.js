import api from "./axios";

// Get all tasks for a selected project
export const getProjectAllTasks = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/tasks`);
  return response.data;
};

// Get one task
export const getTaskById = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}`);
  return response.data;
};

// Create a task inside a project
export const createTask = async (projectId, taskData) => {
  const response = await api.post(`/projects/${projectId}/tasks`, taskData);

  return response.data;
};

// Update a task
export const updateTaskById = async (taskId, taskData) => {
  const response = await api.put(`/tasks/${taskId}`, taskData);
  return response.data;
};

// Delete a task
export const deleteTaskById = async (taskId) => {
  const response = await api.delete(`/tasks/${taskId}`);
  return response.data;
};

export const getProjectTasksPaginated = async (projectId, params = {}) => {
  const response = await api.get(`/projects/${projectId}/tasks`, {
    params,
  });
  return response.data;
};
