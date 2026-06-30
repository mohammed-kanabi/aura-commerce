import { useEffect } from 'react';
import { useReminderStore } from '@/store/reminders';

const REMINDER_PREFIX = 'sami-reminder-fired-';

/**
 * Checks all configured reminders and fires notifications at their scheduled times.
 * Only fires each reminder once per day.
 */
export function useNightlyReminder() {
  const reminders = useReminderStore(s => s.reminders);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkReminders = () => {
      const now = new Date();
      const today = now.toDateString();

      reminders.forEach(reminder => {
        if (!reminder.enabled) return;
        if (now.getHours() !== reminder.hour) return;
        if (now.getMinutes() !== reminder.minute) return;

        const key = REMINDER_PREFIX + reminder.id;
        if (localStorage.getItem(key) === today) return;

        localStorage.setItem(key, today);

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(reminder.title, {
            body: reminder.message,
            icon: '/favicon.png',
            badge: '/pwa-192x192.png',
            tag: `reminder-${reminder.id}`,
          });
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60 * 1000); // check every minute
    return () => clearInterval(interval);
  }, [reminders]);
}
