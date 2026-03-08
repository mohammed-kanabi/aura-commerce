import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, ArrowRight, Leaf, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'signup'>(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async () => {
    if (!phone.trim()) { toast.error('Please enter your phone number'); return; }
    if (mode === 'signup' && !fullName.trim()) { toast.error('Please enter your name'); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: phone.trim(),
      options: mode === 'signup' ? { data: { full_name: fullName.trim() } } : undefined,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setStep('otp');
      toast.success('Verification code sent!');
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) { toast.error('Please enter the code'); return; }
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ phone: phone.trim(), token: otp.trim(), type: 'sms' });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(mode === 'signup' ? 'Account created! Welcome to Sami Market!' : 'Welcome back!');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
            <Leaf className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Sami Market</h1>
          <p className="text-muted-foreground mt-1">Fresh groceries, delivered to you</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-secondary rounded-2xl p-1 mb-6">
          <button
            onClick={() => { setMode('login'); setStep('phone'); setOtp(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LogIn className="w-4 h-4" /> Sign In
          </button>
          <button
            onClick={() => { setMode('signup'); setStep('phone'); setOtp(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'signup' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Sign Up
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-border p-8">
          <h2 className="text-xl font-bold text-card-foreground mb-2">
            {step === 'phone' ? (mode === 'signup' ? 'Create Account' : 'Sign In') : 'Verify Code'}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {step === 'phone'
              ? (mode === 'signup' ? 'Enter your name and phone number' : 'Enter your phone number to sign in')
              : `We sent a code to ${phone}`}
          </p>

          {step === 'phone' ? (
            <div className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Full Name</label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Your full name"
                    type="text"
                    className="w-full px-4 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-lg"
                  />
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+964 7XX XXX XXXX"
                    type="tel"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-lg"
                  />
                </div>
              </div>
              <button
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Continue'} <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Verification Code</label>
                <input
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  placeholder="123456"
                  type="text"
                  maxLength={6}
                  className="w-full px-4 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-lg text-center tracking-[0.5em] font-mono"
                />
              </div>
              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Verifying...' : mode === 'signup' ? 'Create Account' : 'Verify & Sign In'}
              </button>
              <button
                onClick={() => { setStep('phone'); setOtp(''); }}
                className="w-full py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Change phone number
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mt-6 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4" />
            <span>Your information is secure and private</span>
          </div>
        </div>

        {/* Admin Demo - remove for production */}
        <div className="mt-4 text-center">
          <a href="/admin" className="text-xs text-muted-foreground hover:text-foreground underline transition-colors">
            Admin Demo →
          </a>
        </div>
      </motion.div>
    </div>
  );
}
