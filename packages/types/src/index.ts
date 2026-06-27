export * from './user.types';
export * from './project.types';
export * from './blog.types';
export * from './connection.types';
export * from './notification.types';

// Standard API response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
