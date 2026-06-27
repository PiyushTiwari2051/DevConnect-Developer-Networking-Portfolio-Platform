export type NotificationType = 'CONNECTION_REQUEST' | 'CONNECTION_ACCEPTED' | 'SKILL_ENDORSED';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  read: boolean;
  metadata: Record<string, any> | null;
  createdAt: string;
}
