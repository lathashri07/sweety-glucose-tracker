import apiClient from './client';

export async function fetchNotificationsRequest() {
  const { data } = await apiClient.get('/api/notifications');
  return data;
}

export async function markNotificationReadRequest(id) {
  const { data } = await apiClient.patch(`/api/notifications/${id}/read`);
  return data;
}

export async function markAllNotificationsReadRequest() {
  const { data } = await apiClient.patch('/api/notifications/read-all');
  return data;
}

export async function triggerDailyReminderJobRequest() {
  const { data } = await apiClient.post('/api/jobs/daily-reminder');
  return data;
}