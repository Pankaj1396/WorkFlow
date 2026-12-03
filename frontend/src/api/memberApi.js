import api from "./axios";

export const getProjectMembers = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/members`);
  return response.data;
};

export const addProjectMember = async (projectId, email) => {
  const response = await api.post(`/projects/${projectId}/members`, { email });
  return response.data;
};

export const removeProjectMember = async (projectId, memberId) => {
  const response = await api.delete(
    `/projects/${projectId}/members/${memberId}`,
  );
  return response.data;
};
