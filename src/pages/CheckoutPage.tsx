import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { Package, MapPin, Phone, CreditCard, Banknote, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore();
  const currency = useCurrencyStore(s => s.currency);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash');
  const [loading, setLoading] = useState(false);

  // Pre-fill from profile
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

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground mb-2">Please sign in to checkout</h1>
          <p className="text-muted-foreground mb-6">You need an account to place orders.</p>
          <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold">
            Sign In <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!phone.trim()) { toast.error('Please enter your phone number'); return; }
    if (!address.trim()) { toast.error('Please enter your delivery address'); return; }

    setLoading(true);
    const orderItems = items.map(i => ({
      productId: i.product.id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      image: i.product.image,
    }));

    const { error } = await supabase.from('orders').insert({
      user_id: user.id,
      items: orderItems,
      total: total(),
      phone: phone.trim(),
      address: address.trim(),
      payment_method: paymentMethod,
    });

    setLoading(false);
    if (error) {
      toast.error('Failed to place order. Please try again.');
    } else {
      toast.success('Order placed successfully! 🎉');
      clearCart();
      navigate('/track-order');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-foreground mb-8">Checkout</h1>

        {/* Order Summary */}
        <div className="bg-card rounded-3xl border border-border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-card-foreground">Order Summary</h2>
          </div>
          <div className="space-y-3 mb-4">
            {items.map(item => (
              <div key={item.product.id} className="flex items-center gap-3 p-3 rounded-xl bg-background">
                <img src={item.product.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                </div>
                <span className="text-sm font-bold text-foreground">{formatPrice(item.product.price * item.quantity, currency)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-3 flex justify-between">
            <span className="font-semibold text-foreground">Total</span>
            <span className="text-xl font-bold text-foreground">{formatPrice(total(), currency)}</span>
          </div>
        </div>

        {/* Phone & Address */}
        <div className="bg-card rounded-3xl border border-border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-card-foreground">Delivery Info</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+964 7XX XXX XXXX"
                  type="tel"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Delivery Address</label>
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Enter your full delivery address..."
                rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-card rounded-3xl border border-border p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-card-foreground">Payment Method</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPaymentMethod('cash')}
              className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all ${
                paymentMethod === 'cash'
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground'
              }`}
            >
              <Banknote className={`w-8 h-8 ${paymentMethod === 'cash' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-sm font-semibold ${paymentMethod === 'cash' ? 'text-foreground' : 'text-muted-foreground'}`}>
                Cash on Delivery
              </span>
              {paymentMethod === 'cash' && <CheckCircle className="w-4 h-4 text-primary" />}
            </button>
            <button
              onClick={() => setPaymentMethod('online')}
              className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all ${
                paymentMethod === 'online'
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground'
              }`}
            >
              <CreditCard className={`w-8 h-8 ${paymentMethod === 'online' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className={`text-sm font-semibold ${paymentMethod === 'online' ? 'text-foreground' : 'text-muted-foreground'}`}>
                Online Payment
              </span>
              {paymentMethod === 'online' && <CheckCircle className="w-4 h-4 text-primary" />}
            </button>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Place Order'} <ArrowRight className="w-5 h-5" />
        </button>
      </motion.div>
    </div>
  );
}
