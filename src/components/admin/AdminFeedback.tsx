'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { Check, CircleAlert, Info, X } from 'lucide-react';
import {
  getLatestAnnouncement,
  initialFeedbackState,
  notificationReducer,
  type AdminNotification,
  type AdminNotificationType,
} from './admin-feedback-state';

type NotificationInput = Omit<AdminNotification, 'id' | 'type'>;

type AdminFeedbackContextValue = {
  notify: (type: AdminNotificationType, input: NotificationInput) => void;
  success: (input: NotificationInput) => void;
  error: (input: NotificationInput) => void;
  info: (input: NotificationInput) => void;
};

const AdminFeedbackContext = createContext<AdminFeedbackContextValue | null>(null);

const notificationStyles: Record<AdminNotificationType, string> = {
  success: 'bg-[#00C6AE]',
  error: 'bg-[#F86F64]',
  info: 'bg-[#F6BF75]',
};

const notificationIcons = {
  success: Check,
  error: CircleAlert,
  info: Info,
};

function createNotificationId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `notification-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function AdminFeedbackProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(notificationReducer, initialFeedbackState);

  const notify = useCallback((type: AdminNotificationType, input: NotificationInput) => {
    const notification: AdminNotification = {
      ...input,
      id: createNotificationId(),
      type,
    };

    dispatch({ type: 'add', notification });
    window.setTimeout(() => {
      dispatch({ type: 'dismiss', id: notification.id });
    }, 4500);
  }, []);

  const value = useMemo<AdminFeedbackContextValue>(() => ({
    notify,
    success: (input) => notify('success', input),
    error: (input) => notify('error', input),
    info: (input) => notify('info', input),
  }), [notify]);

  return (
    <AdminFeedbackContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {getLatestAnnouncement(state.notifications, 'polite')}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {getLatestAnnouncement(state.notifications, 'assertive')}
      </div>
      <div
        aria-label="Notifikasi admin"
        className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:top-6 sm:w-[24rem]"
      >
        {state.notifications.map((notification) => {
          const Icon = notificationIcons[notification.type];
          return (
            <div
              key={notification.id}
              data-notification-type={notification.type}
              className={`pointer-events-auto w-full border-2 border-black p-4 text-black shadow-[4px_4px_0_0_#000] ${notificationStyles[notification.type]}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center border-2 border-black bg-white" aria-hidden="true">
                  <Icon className="size-4" strokeWidth={3} />
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="font-black leading-tight">{notification.title}</p>
                  {notification.message && (
                    <p className="mt-1 text-sm font-semibold leading-snug">{notification.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'dismiss', id: notification.id })}
                  aria-label={`Tutup notifikasi: ${notification.title}`}
                  className="flex size-11 shrink-0 items-center justify-center border-2 border-black bg-white transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <X className="size-4" strokeWidth={3} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback() {
  const context = useContext(AdminFeedbackContext);
  if (!context) {
    throw new Error('useAdminFeedback harus digunakan di dalam AdminFeedbackProvider.');
  }
  return context;
}
