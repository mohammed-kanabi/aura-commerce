import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, ArrowRight, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authLimiter } from '@/lib/rateLimit';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'signup'>(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/' },
    });
    if (error) toast.error(error.message);
  };

  const handleSendOtp = async () => {
    if (!authLimiter.canProceed('otp-send')) {
      const sec = Math.ceil(authLimiter.getRemainingTime('otp-send') / 1000);
      toast.error(`Too many attempts. Try again in ${sec}s`);
      return;
    }
    if (!phone.trim()) { toast.error('Please enter your phone number'); return; }
    if (mode === 'signup' && !fullName.trim()) { toast.error('Please enter your name'); return; }
    setLoading(true);
    let formattedPhone = phone.trim();
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+964' + formattedPhone.slice(1);
    } else if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+964' + formattedPhone;
    }
    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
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
    let formattedPhone = phone.trim();
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+964' + formattedPhone.slice(1);
    } else if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+964' + formattedPhone;
    }
    const { error } = await supabase.auth.verifyOtp({ phone: formattedPhone, token: otp.trim(), type: 'sms' });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(mode === 'signup' ? 'Account created!' : 'Welcome back!');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-stretch justify-center">
      <div className="w-full min-h-screen bg-background relative flex flex-col items-center justify-center px-5 md:max-w-[480px] md:shadow-2xl md:border-x md:border-border/40">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t('profile.back')}
        </Link>
        <Link to="/" className="text-center mb-8 block">
          <img src={logoImg} alt="Sami Market" className="w-20 h-20 mx-auto mb-3 object-contain" />
          <h1 className="text-3xl font-bold text-foreground">Sami Market</h1>
          <p className="text-muted-foreground mt-1 text-sm">{t('home.tagline')}</p>
        </Link>

        {/* Mode Toggle */}
        <div className="flex bg-secondary rounded-2xl p-1 mb-6">
          <button
            onClick={() => { setMode('login'); setStep('phone'); setOtp(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LogIn className="w-4 h-4" /> {t('auth.signIn')}
          </button>
          <button
            onClick={() => { setMode('signup'); setStep('phone'); setOtp(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
              mode === 'signup' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserPlus className="w-4 h-4" /> {t('auth.signUp')}
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-border p-6">
          {step === 'phone' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-card-foreground mb-1">
                {mode === 'signup' ? t('auth.createAccount') : t('auth.signIn')}
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                {mode === 'signup' ? t('auth.enterNamePhone') : t('auth.enterPhone')}
              </p>

              {mode === 'signup' && (
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">{t('auth.fullName')}</label>
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder={t('auth.fullName')}
                    type="text"
                    className="w-full px-4 py-3.5 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-lg"
                  />
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t('auth.phone')}</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="07XX XXX XXXX"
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
                {loading ? t('common.loading') : t('auth.continue')} <ArrowRight className="w-5 h-5" />
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 pt-2">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">{t('auth.or')}</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Google Sign In */}
              <button
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl bg-background border border-border font-semibold text-foreground hover:bg-secondary/50 active:scale-[0.98] transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                {t('auth.continueGoogle')}
              </button>

            </div>
          )}

          {step === 'otp' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-card-foreground mb-1">{t('auth.verifyCode')}</h2>
              <p className="text-sm text-muted-foreground mb-4">{t('auth.codeSent')} {phone}</p>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t('auth.verificationCode')}</label>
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
                {loading ? t('common.loading') : t('auth.verifySignIn')}
              </button>
              <button
                onClick={() => { setStep('phone'); setOtp(''); }}
                className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {t('auth.changePhone')}
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mt-5 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('auth.secureInfo')}</span>
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
