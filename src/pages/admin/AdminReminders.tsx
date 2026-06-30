import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, Edit, Trash2, X, Save, Clock, ToggleLeft, ToggleRight } from 'lucide-react';
import { useReminderStore, ReminderConfig } from '@/store/reminders';
import { toast } from 'sonner';

export default function AdminReminders() {
  const { reminders, addReminder, updateReminder, deleteReminder, toggleReminder } = useReminderStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', message: '', hour: '21', minute: '0' });

  const openAdd = () => {
    setEditingId(null);
    setForm({ title: '', message: '', hour: '21', minute: '0' });
    setShowModal(true);
  };

  const openEdit = (r: ReminderConfig) => {
    setEditingId(r.id);
    setForm({ title: r.title, message: r.message, hour: String(r.hour), minute: String(r.minute) });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.title || !form.message) { toast.error('Title and message required'); return; }
    const hour = Number(form.hour);
    const minute = Number(form.minute);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) { toast.error('Invalid time'); return; }

    if (editingId) {
      updateReminder(editingId, { title: form.title, message: form.message, hour, minute });
      toast.success('Reminder updated');
    } else {
      addReminder({ enabled: true, title: form.title, message: form.message, hour, minute });
      toast.success('Reminder created');
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    deleteReminder(id);
    toast.success('Reminder deleted');
  };

  const formatTime = (hour: number, minute: number) => {
    const h = hour % 12 || 12;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${h}:${String(minute).padStart(2, '0')} ${ampm}`;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reminders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Schedule notifications to remind customers to order</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all">
          <Plus className="w-3.5 h-3.5" /> Add Reminder
        </button>
      </div>

      {/* Info card */}
      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">How reminders work</p>
            <p className="text-xs text-muted-foreground mt-1">
              Notifications are sent to users who have the app installed (PWA) at the scheduled time daily.
              Users must grant notification permission. Each reminder only fires once per day.
            </p>
          </div>
        </div>
      </div>

      {/* Reminder list */}
      <div className="space-y-3">
        {reminders.length === 0 && (
          <div className="text-center py-12">
            <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No reminders configured</p>
          </div>
        )}

        {reminders.map(r => (
          <div key={r.id} className="bg-card rounded-2xl border border-border/40 p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-bold text-foreground truncate">{r.title}</h3>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${r.enabled ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {r.enabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{r.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/30">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span className="font-semibold text-foreground">{formatTime(r.hour, r.minute)}</span>
                <span>every day</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => toggleReminder(r.id)} className="p-2 rounded-xl hover:bg-secondary transition-colors">
                  {r.enabled ? (
                    <ToggleRight className="w-5 h-5 text-success" />
                  ) : (
                    <ToggleLeft className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>
                <button onClick={() => openEdit(r)} className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-colors">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(r.id)} className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-5 w-full max-w-sm shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-foreground">{editingId ? 'Edit Reminder' : 'New Reminder'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">Title</label>
                  <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="🛒 Reminder Title"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">Message</label>
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={3}
                    placeholder="Don't forget to order..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">Hour (0-23)</label>
                    <input value={form.hour} onChange={e => setForm({ ...form, hour: e.target.value })} type="number" min="0" max="23"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">Minute (0-59)</label>
                    <input value={form.minute} onChange={e => setForm({ ...form, minute: e.target.value })} type="number" min="0" max="59"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Scheduled at: <b>{formatTime(Number(form.hour) || 0, Number(form.minute) || 0)}</b> every day
                </p>
                <button onClick={handleSave} className="w-full py-3 rounded-xl gradient-primary text-primary-foreground text-sm font-bold active:scale-[0.97] transition-all flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> {editingId ? 'Update' : 'Create'} Reminder
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
