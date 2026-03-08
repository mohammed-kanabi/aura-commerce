import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store';
import { useCurrencyStore, formatPrice } from '@/store/currency';
import { CheckCircle, CreditCard, MapPin, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const steps = ['Shipping', 'Payment', 'Review'];

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore();
  const currency = useCurrencyStore(s => s.currency);
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({ fullName: '', street: '', city: '', state: '', zipCode: '', country: 'US', phone: '' });

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = () => {
    toast.success('Order placed successfully!');
    clearCart();
    navigate('/track-order');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-foreground mb-8">Checkout</h1>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                i <= step ? 'gradient-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
              }`}>
                {i < step ? <CheckCircle className="w-5 h-5" /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${i <= step ? 'text-foreground' : 'text-muted-foreground'}`}>{s}</span>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-primary' : 'bg-border'}`} />}
            </div>
          ))}
        </div>

        {/* Step 0: Shipping */}
        {step === 0 && (
          <motion.div key="shipping" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card rounded-3xl border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">Shipping Address</h2>
            </div>
            <div className="space-y-4">
              <input value={address.fullName} onChange={e => setAddress({ ...address, fullName: e.target.value })} placeholder="Full Name" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <input value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} placeholder="Street Address" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <div className="grid grid-cols-2 gap-4">
                <input value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} placeholder="City" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                <input value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} placeholder="State" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input value={address.zipCode} onChange={e => setAddress({ ...address, zipCode: e.target.value })} placeholder="ZIP Code" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                <input value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} placeholder="Phone" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>
            <button onClick={() => setStep(1)} className="w-full mt-6 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
              Continue to Payment
            </button>
          </motion.div>
        )}

        {/* Step 1: Payment */}
        {step === 1 && (
          <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card rounded-3xl border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">Payment Method</h2>
            </div>
            <div className="space-y-4">
              <input placeholder="Card Number" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="MM/YY" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                <input placeholder="CVV" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <input placeholder="Cardholder Name" className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(0)} className="flex-1 py-4 rounded-2xl border-2 border-border text-foreground font-semibold hover:bg-secondary transition-colors">
                Back
              </button>
              <button onClick={() => setStep(2)} className="flex-1 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Review Order
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Review */}
        {step === 2 && (
          <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card rounded-3xl border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <Package className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-card-foreground">Order Review</h2>
            </div>
            <div className="space-y-3 mb-6">
              {items.map(item => (
                <div key={item.product.id} className="flex items-center gap-3 p-3 rounded-xl bg-background">
                  <img src={item.product.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-foreground">{formatPrice(item.product.price * item.quantity, currency)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-4 mb-6">
              <div className="flex justify-between text-lg font-bold">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">{formatPrice(total(), currency)}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-2xl border-2 border-border text-foreground font-semibold hover:bg-secondary transition-colors">
                Back
              </button>
              <button onClick={handlePlaceOrder} className="flex-1 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Place Order
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
