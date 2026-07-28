export type NotificationCategory = 'WORK_ORDER' | 'ENVIRONMENTAL' | 'CAPACITY' | 'CROSS_CONNECT' | 'CONTRACT' | 'COMPLIANCE';
export type NotificationStatus = 'UNREAD' | 'READ' | 'DISMISSED';

export interface NotificationResponse {
  notificationId: number;
  userId: number;
  message: string;
  category: NotificationCategory;
  status: NotificationStatus;
  createdDate: string;
}