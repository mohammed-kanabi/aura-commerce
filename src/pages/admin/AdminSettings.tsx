import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Store, Bell, Truck, CreditCard, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteSettings } from '@/store/siteSettings';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminSettings() {
  const { settings, updateSettings } = useSiteSettings();
  const [deliveryFee, setDeliveryFee] = useState('0');
  const [minOrder, setMinOrder] = useState('15');
  const [notifications, setNotifications] = useState({ orders: true, feedback: true, tickets: false });

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-2xl">
      <motion.div variants={item}>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage your store configuration</p>
      </motion.div>

      {/* Store Info */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">Store Information</h2>
            <p className="text-xs text-muted-foreground">Basic store details</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Store Name</label>
            <input value={settings.siteName} onChange={e => updateSettings({ siteName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Phone</label>
              <input value={settings.phone} onChange={e => updateSettings({ phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Email</label>
              <input value={settings.email} onChange={e => updateSettings({ email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Address</label>
            <input value={settings.address} onChange={e => updateSettings({ address: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
      </motion.div>

      {/* Delivery */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">Delivery & Orders</h2>
            <p className="text-xs text-muted-foreground">Configure delivery settings</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Delivery Fee ($)</label>
            <input value={deliveryFee} onChange={e => setDeliveryFee(e.target.value)} type="number"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Minimum Order ($)</label>
            <input value={minOrder} onChange={e => setMinOrder(e.target.value)} type="number"
              className="w-full px-4 py-3 rounded-xl bg-background border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={item} className="bg-card rounded-2xl border border-border/60 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">Notifications</h2>
            <p className="text-xs text-muted-foreground">Choose what alerts you receive</p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { key: 'orders', label: 'New Orders', desc: 'Get notified for every new order' },
            { key: 'feedback', label: 'Customer Feedback', desc: 'Alerts for new feedback submissions' },
            { key: 'tickets', label: 'Support Tickets', desc: 'Notifications for new support requests' },
          ].map(n => (
            <div key={n.key} className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/30 transition-colors">
              <div>
                <p className="text-sm font-semibold text-foreground">{n.label}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
              <button
                onClick={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key as keyof typeof prev] }))}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  notifications[n.key as keyof typeof notifications] ? 'bg-primary' : 'bg-secondary'
                }`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                  notifications[n.key as keyof typeof notifications] ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item}>
        <button onClick={handleSave} className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md shadow-primary/20 w-full">
          <Save className="w-5 h-5" /> Save Settings
        </button>
      </motion.div>
    </motion.div>
  );
}
