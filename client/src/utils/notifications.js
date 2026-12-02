import { Calendar, Compass, Box, Utensils } from 'lucide-react';

export const NOTIFICATION_MODULES = [
  {
    id: 'campus',
    name: 'Campus Indoor Navigation',
    icon: Compass,
    settingKey: 'campusAlerts',
    emptyTitle: 'No new campus alerts',
    emptyMessage: 'Campus indoor map and general announcements are up to date.',
    defaultCategory: 'Campus Update',
  },
  {
    id: 'exam',
    name: 'Exam System',
    icon: Calendar,
    settingKey: 'examAlerts',
    emptyTitle: 'No new exam alerts',
    emptyMessage: 'Your exam schedule is current and there are no new timetable updates to review right now.',
    defaultCategory: 'Exam Notice',
  },
  {
    id: 'lost-found',
    name: 'Lost and Found',
    icon: Box,
    settingKey: 'lostFoundAlerts',
    emptyTitle: 'No new Lost & Found alerts',
    emptyMessage: 'No new item match, recovery, or claim updates in your queue right now.',
    defaultCategory: 'Recovery Update',
  },
  {
    id: 'canteen',
    name: 'Smart Canteen',
    icon: Utensils,
    settingKey: 'canteenAlerts',
    emptyTitle: 'No new canteen alerts',
    emptyMessage: 'No active canteen order or pickup queue updates right now.',
    defaultCategory: 'Order Update',
  },
];

export function parseNotificationPayload(rawMessage) {
  const lines = String(rawMessage || '').split('\n');
  const bodyLines = [];
  let attachmentName = '';
  let fileUrl = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (bodyLines.length > 0) bodyLines.push('');
      continue;
    }
    const lower = trimmed.toLowerCase();
    if (lower.startsWith('attachment:')) {
      attachmentName = trimmed.slice('attachment:'.length).trim();
    } else if (lower.startsWith('fileurl:')) {
      fileUrl = trimmed.slice('fileurl:'.length).trim();
    } else {
      bodyLines.push(trimmed);
    }
  }

  let viewUrl = fileUrl;
  let downloadUrl = fileUrl;
  if (fileUrl.startsWith('/static/uploads/exams/')) {
    const storedName = fileUrl.split('/').pop();
    const base = `/api/exams/files/${encodeURIComponent(storedName)}`;
    viewUrl = base;
    downloadUrl = `${base}?download=1&name=${encodeURIComponent(attachmentName || storedName)}`;
  }

  return {
    bodyText: bodyLines.join('\n').trim() || String(rawMessage || '').trim(),
    attachmentName: attachmentName || (fileUrl ? fileUrl.split('/').pop() : ''),
    fileUrl,
    viewUrl,
    downloadUrl,
  };
}

export async function fetchModuleNotifications(currentUser) {
  const userIdParam = encodeURIComponent(currentUser?.id || '');
  const roleParam = encodeURIComponent(currentUser?.role || 'student');
  const res = await fetch(`/api/notifications?userId=${userIdParam}&role=${roleParam}`);
  const data = await res.json();
  return data;
}

export async function markNotificationsRead({ id = null, moduleKey = null, userId = null } = {}) {
  const res = await fetch('/api/notifications/mark-read', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...(id !== null && id !== undefined ? { id } : {}),
      ...(moduleKey ? { module: moduleKey } : {}),
      userId,
    }),
  });
  window.dispatchEvent(new Event('campus360:notifications-updated'));
  return res.json();
}
