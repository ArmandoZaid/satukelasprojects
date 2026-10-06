export type AdminNotificationType = 'success' | 'error' | 'info';

export type AdminNotification = {
  id: string;
  type: AdminNotificationType;
  title: string;
  message?: string;
};

export type AdminFeedbackState = {
  notifications: AdminNotification[];
};

export type AdminFeedbackAction =
  | { type: 'add'; notification: AdminNotification }
  | { type: 'dismiss'; id: string };

export const initialFeedbackState: AdminFeedbackState = {
  notifications: [],
};

export function getLatestAnnouncement(
  notifications: AdminNotification[],
  priority: 'polite' | 'assertive',
) {
  const matching = notifications.filter((notification) => (
    priority === 'assertive'
      ? notification.type === 'error'
      : notification.type !== 'error'
  ));
  const latest = matching.at(-1);
  if (!latest) return '';
  return latest.message ? `${latest.title}. ${latest.message}` : latest.title;
}

export function notificationReducer(
  state: AdminFeedbackState,
  action: AdminFeedbackAction,
): AdminFeedbackState {
  if (action.type === 'dismiss') {
    return {
      notifications: state.notifications.filter(
        (notification) => notification.id !== action.id,
      ),
    };
  }

  return {
    notifications: [...state.notifications, action.notification].slice(-3),
  };
}
