import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { Package, MapPin, Phone, CreditCard, Banknote, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { orderLimiter } from '@/lib/rateLimit';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const { items, total, clearCart } = useCartStore();
  const currency = useCurrencyStore(s => s.currency);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setPhone(user.phone || '');
      supabase.from('profiles').select('address, phone').eq('user_id', user.id).single().then(({ data }) => {
        if (data) {
          if (data.address) setAddress(data.address);
          if (data.phone) setPhone(data.phone);
        }
      });
    }
  }, [user]);

  if (items.length === 0) { navigate('/cart'); return null; }

  if (!user) {
    return (
      <div className="px-5 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold text-foreground mb-1.5">{t('checkout.signInRequired')}</h1>
          <p className="text-sm text-muted-foreground mb-6">{t('checkout.signInDesc')}</p>
          <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all">
            {t('checkout.signIn')} <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!orderLimiter.canProceed('place-order')) {
      const sec = Math.ceil(orderLimiter.getRemainingTime('place-order') / 1000);
      toast.error(`Too many attempts. Try again in ${sec}s`);
      return;
    }
    if (!phone.trim()) { toast.error(t('checkout.phone')); return; }
    if (!address.trim()) { toast.error(t('checkout.address')); return; }

    setLoading(true);
    const orderItems = items.map(i => ({
      productId: i.product.id, name: i.product.name,
      price: i.product.price, quantity: i.quantity, image: i.product.image,
    }));

    const { error } = await supabase.from('orders').insert({
      user_id: user.id, items: orderItems, total: total(),
      phone: phone.trim(), address: address.trim(), payment_method: paymentMethod,
    });

    setLoading(false);
    if (error) { toast.error('Failed'); }
    else { toast.success('🎉'); clearCart(); navigate('/track-order'); }
  };

  return (
    <div className="px-5 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-5">{t('checkout.title')}</h1>

        {/* Order Summary */}
        <div className="bg-card rounded-3xl border border-border/50 p-5 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">{t('checkout.orderSummary')}</h2>
          </div>
          <div className="space-y-2 mb-3">
            {items.map(item => (
              <div key={item.product.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-background">
                <img src={item.product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{item.product.name}</p>
                  <p className="text-[10px] text-muted-foreground">× {item.quantity}</p>
                </div>
                <span className="text-xs font-bold text-foreground">{formatPrice(item.product.price * item.quantity, currency)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border/40 pt-2.5 flex justify-between">
            <span className="text-sm font-bold text-foreground">{t('checkout.total')}</span>
            <span className="text-lg font-bold text-foreground">{formatPrice(total(), currency)}</span>
          </div>
        </div>

        {/* Delivery Info */}
        <div className="bg-card rounded-3xl border border-border/50 p-5 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">{t('checkout.deliveryInfo')}</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('checkout.phone')}</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder={t('checkout.phonePlaceholder')} type="tel"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('checkout.address')}</label>
              <textarea value={address} onChange={e => setAddress(e.target.value)}
                placeholder={t('checkout.addressPlaceholder')} rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="bg-card rounded-3xl border border-border/50 p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">{t('checkout.paymentMethod')}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setPaymentMethod('cash')}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                paymentMethod === 'cash' ? 'border-primary bg-primary/5' : 'border-border/60'
              }`}>
              <Banknote className={`w-6 h-6 ${paymentMethod === 'cash' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-xs font-semibold text-center ${paymentMethod === 'cash' ? 'text-foreground' : 'text-muted-foreground'}`}>
                {t('checkout.cashOnDelivery')}
              </span>
              {paymentMethod === 'cash' && <CheckCircle className="w-3.5 h-3.5 text-primary" />}
            </button>
          </div>
        </div>

        <button onClick={handlePlaceOrder} disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all disabled:opacity-50 shadow-md shadow-primary/20">
          {loading ? t('checkout.placing') : t('checkout.placeOrder')} <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
