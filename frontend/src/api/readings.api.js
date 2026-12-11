import apiClient from './client';

export async function fetchReadingsRequest(params = {}) {
  const { data } = await apiClient.get('/api/readings', { params });
  return data;
}

export async function createReadingRequest(payload) {
  const { data } = await apiClient.post('/api/readings', payload);
  return data;
}

export async function updateReadingRequest(id, payload) {
  const { data } = await apiClient.put(`/api/readings/${id}`, payload);
  return data;
}

export async function deleteReadingRequest(id) {
  const { data } = await apiClient.delete(`/api/readings/${id}`);
  return data;
}