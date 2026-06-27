import { apiClient } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  User,
  Project,
  BlogPost,
  Connection,
  Notification,
} from '@devconnect/types';

export const authApi = {
  register: (data: any) =>
    apiClient.post<ApiResponse<any>>('/auth/register', data).then((r) => r.data),
  login: (data: any) =>
    apiClient.post<ApiResponse<any>>('/auth/login', data).then((r) => r.data),
  logout: () => apiClient.post<ApiResponse<any>>('/auth/logout').then((r) => r.data),
  me: () => apiClient.get<ApiResponse<any>>('/auth/me').then((r) => r.data),
  checkUsername: (username: string) =>
    apiClient
      .get<ApiResponse<{ available: boolean }>>(`/auth/check-username?username=${username}`)
      .then((r) => r.data),
};

export const usersApi = {
  getProfile: (username: string) =>
    apiClient.get<ApiResponse<any>>(`/users/profile/${username}`).then((r) => r.data),
  updateProfile: (data: any) =>
    apiClient.patch<ApiResponse<User>>('/users/me', data).then((r) => r.data),
  updateAvatar: (formData: FormData) =>
    apiClient
      .patch<ApiResponse<{ avatarUrl: string }>>('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  endorseSkill: (userId: string, skill: string) =>
    apiClient.post<ApiResponse<any>>('/users/endorse', { userId, skill }).then((r) => r.data),
  discover: (params: { skills?: string[]; location?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params.skills && params.skills.length > 0) {
      params.skills.forEach((s) => query.append('skills', s));
    }
    if (params.location) query.set('location', params.location);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    return apiClient
      .get<ApiResponse<PaginatedResponse<any>>>(`/users/discover?${query.toString()}`)
      .then((r) => r.data);
  },
};

export const connectionsApi = {
  sendRequest: (addresseeId: string) =>
    apiClient.post<ApiResponse<Connection>>('/connections', { addresseeId }).then((r) => r.data),
  respond: (connectionId: string, action: 'ACCEPTED' | 'REJECTED') =>
    apiClient
      .patch<ApiResponse<Connection>>(`/connections/${connectionId}`, { action })
      .then((r) => r.data),
  getConnections: () => apiClient.get<ApiResponse<any[]>>('/connections').then((r) => r.data),
  getPending: () => apiClient.get<ApiResponse<any[]>>('/connections/pending').then((r) => r.data),
  getSent: () => apiClient.get<ApiResponse<any[]>>('/connections/sent').then((r) => r.data),
  remove: (connectionId: string) =>
    apiClient.delete<ApiResponse<{ id: string }>>(`/connections/${connectionId}`).then((r) => r.data),
};

export const projectsApi = {
  create: (data: any) =>
    apiClient.post<ApiResponse<Project>>('/projects', data).then((r) => r.data),
  update: (projectId: string, data: any) =>
    apiClient.patch<ApiResponse<Project>>(`/projects/${projectId}`, data).then((r) => r.data),
  remove: (projectId: string) =>
    apiClient.delete<ApiResponse<{ id: string }>>(`/projects/${projectId}`).then((r) => r.data),
};

export const blogApi = {
  list: (params: { page?: number; limit?: number; authorId?: string }) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.authorId) query.set('authorId', params.authorId);
    return apiClient
      .get<ApiResponse<PaginatedResponse<BlogPost>>>(`/blog?${query.toString()}`)
      .then((r) => r.data);
  },
  getBySlug: (slug: string) =>
    apiClient.get<ApiResponse<BlogPost>>(`/blog/${slug}`).then((r) => r.data),
  create: (data: any) =>
    apiClient.post<ApiResponse<BlogPost>>('/blog', data).then((r) => r.data),
  update: (postId: string, data: any) =>
    apiClient.patch<ApiResponse<BlogPost>>(`/blog/${postId}`, data).then((r) => r.data),
  remove: (postId: string) =>
    apiClient.delete<ApiResponse<{ id: string }>>(`/blog/${postId}`).then((r) => r.data),
};

export const notificationsApi = {
  list: () => apiClient.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data),
  markAllRead: () => apiClient.patch<ApiResponse<any>>('/notifications/mark-all').then((r) => r.data),
  markRead: (notificationId: string) =>
    apiClient.patch<ApiResponse<Notification>>(`/notifications/${notificationId}`).then((r) => r.data),
};
