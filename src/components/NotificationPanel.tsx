import { useState, useEffect, useRef } from 'react';
import { Bell, X, ShoppingBag, Tag, Megaphone, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrders } from '@/hooks/useOrders';
import { formatPrice } from '@/store/currency';

interface Notification {
  id: string;
  type: 'order' | 'promo' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const NOTIF_KEY = 'sami-market-notifications';
const LAST_CHECK_KEY = 'sami-market-notif-last-check';

function getStoredNotifs(): Notification[] {
  try {
    return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]');
  } catch { return []; }
}

function storeNotifs(notifs: Notification[]) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs.slice(0, 50)));
}

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(getStoredNotifs);
  const { data: orders = [] } = useOrders();

  const unreadCount = notifications.filter(n => !n.read).length;

  // Generate notifications from order status changes
  useEffect(() => {
    if (orders.length === 0) return;
    const lastCheck = localStorage.getItem(LAST_CHECK_KEY) || '1970-01-01T00:00:00Z';
    const newNotifs: Notification[] = [];

    orders.forEach(order => {
      if (order.updated_at > lastCheck && order.status !== 'pending') {
        const existing = notifications.find(n => n.id === `order-${order.id}-${order.status}`);
        if (!existing) {
          newNotifs.push({
            id: `order-${order.id}-${order.status}`,
            type: 'order',
            title: `Order ${order.status}`,
            message: `Your order (${formatPrice(order.total)}) is now ${order.status}.`,
            time: order.updated_at,
            read: false,
          });
        }
      }
    });

    if (newNotifs.length > 0) {
      const updated = [...newNotifs, ...notifications];
      setNotifications(updated);
      storeNotifs(updated);
    }
    localStorage.setItem(LAST_CHECK_KEY, new Date().toISOString());
  }, [orders]);

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    storeNotifs(updated);
  };

  const clearAll = () => {
    setNotifications([]);
    storeNotifs([]);
    setOpen(false);
  };

  const getIcon = (type: string) => {
    if (type === 'order') return <ShoppingBag className="w-4 h-4 text-primary" />;
    if (type === 'promo') return <Tag className="w-4 h-4 text-accent" />;
    return <Megaphone className="w-4 h-4 text-warning" />;
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <>
      {/* Bell button */}
      <button
        onClick={() => { setOpen(!open); if (!open) markAllRead(); }}
        className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-background/80 active:scale-90 transition-all relative"
        aria-label="Notifications"
      >
        <Bell className="w-[17px] h-[17px] text-foreground/60" strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-[3px] rounded-full bg-destructive text-destructive-foreground text-[8px] flex items-center justify-center font-bold ring-[2px] ring-secondary/50">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Fullscreen overlay + panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-foreground/20 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-16 right-4 left-4 z-[101] max-w-sm ms-auto bg-card rounded-2xl border border-border/50 shadow-2xl shadow-black/10 overflow-hidden flex flex-col max-h-[70vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 flex-shrink-0">
                <h3 className="text-sm font-bold text-foreground">Notifications</h3>
                <div className="flex items-center gap-1">
                  {notifications.length > 0 && (
                    <button onClick={clearAll} className="p-1.5 rounded-lg hover:bg-secondary/80 transition-colors" title="Clear all">
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  )}
                  <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary/80 transition-colors">
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </div>
              </div>

              {/* Notification list */}
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No notifications yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/30">
                    {notifications.map(n => (
                      <div key={n.id} className={`flex gap-3 px-4 py-3 transition-colors ${!n.read ? 'bg-primary/[0.03]' : ''}`}>
                        <div className="w-8 h-8 rounded-xl bg-secondary/60 flex items-center justify-center flex-shrink-0 mt-0.5">
                          {getIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground">{n.title}</p>
                          <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1">{timeAgo(n.time)}</p>
                        </div>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
