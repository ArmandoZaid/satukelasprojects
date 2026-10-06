import { describe, expect, it } from 'vitest';
import {
  getLatestAnnouncement,
  initialFeedbackState,
  notificationReducer,
  type AdminNotification,
} from './admin-feedback-state';

const success: AdminNotification = {
  id: 'notice-1',
  type: 'success',
  title: 'Artikel ditambahkan',
  message: 'Artikel kini tersedia di daftar admin.',
};

describe('notificationReducer', () => {
  it('adds a notification to the live region', () => {
    expect(notificationReducer(initialFeedbackState, { type: 'add', notification: success })).toEqual({
      notifications: [success],
    });
  });

  it('removes only the dismissed notification', () => {
    const error: AdminNotification = {
      id: 'notice-2',
      type: 'error',
      title: 'Perubahan gagal disimpan',
    };
    const state = { notifications: [success, error] };

    expect(notificationReducer(state, { type: 'dismiss', id: success.id })).toEqual({
      notifications: [error],
    });
  });

  it('keeps at most three recent notifications', () => {
    const state = ['1', '2', '3'].reduce(
      (current, id) => notificationReducer(current, {
        type: 'add',
        notification: { id, type: 'info', title: `Pesan ${id}` },
      }),
      initialFeedbackState,
    );

    const next = notificationReducer(state, {
      type: 'add',
      notification: { id: '4', type: 'success', title: 'Pesan 4' },
    });

    expect(next.notifications.map((notification) => notification.id)).toEqual(['2', '3', '4']);
  });

  it('keeps the latest polite and assertive announcement separately', () => {
    const error: AdminNotification = {
      id: 'notice-2',
      type: 'error',
      title: 'Perubahan gagal disimpan',
      message: 'Coba lagi.',
    };

    expect(getLatestAnnouncement([success, error], 'polite')).toBe(
      'Artikel ditambahkan. Artikel kini tersedia di daftar admin.',
    );
    expect(getLatestAnnouncement([success, error], 'assertive')).toBe(
      'Perubahan gagal disimpan. Coba lagi.',
    );
  });
});
