import apiClient from './client';

export async function fetchReportsRequest(date) {
  const { data } = await apiClient.get('/api/reports', {
    params: date ? { date } : {},
  });
  return data;
}