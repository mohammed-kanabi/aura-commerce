import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ReminderConfig {
  id: string;
  enabled: boolean;
  hour: number; // 0-23
  minute: number; // 0-59
  title: string;
  message: string;
}

interface ReminderStore {
  reminders: ReminderConfig[];
  addReminder: (reminder: Omit<ReminderConfig, 'id'>) => void;
  updateReminder: (id: string, data: Partial<ReminderConfig>) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string) => void;
}

export const useReminderStore = create<ReminderStore>()(
  persist(
    (set, get) => ({
      reminders: [
        {
          id: 'default-night',
          enabled: true,
          hour: 21,
          minute: 0,
          title: '🛒 Sami Market Reminder',
          message: "Don't forget to order what you need for tomorrow! Fresh groceries delivered to your door.",
        },
      ],
      addReminder: (reminder) => set({
        reminders: [...get().reminders, { ...reminder, id: Date.now().toString() }],
      }),
      updateReminder: (id, data) => set({
        reminders: get().reminders.map(r => r.id === id ? { ...r, ...data } : r),
      }),
      deleteReminder: (id) => set({
        reminders: get().reminders.filter(r => r.id !== id),
      }),
      toggleReminder: (id) => set({
        reminders: get().reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r),
      }),
    }),
    { name: 'sami-market-reminders' }
  )
);
