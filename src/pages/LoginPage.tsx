import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, ArrowRight, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import logoImg from '@/assets/logo.png';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authLimiter } from '@/lib/rateLimit';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation();
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>('form');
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

  // Email auth
  const handleEmailAuth = async () => {
    if (!authLimiter.canProceed('email-auth')) {
      const sec = Math.ceil(authLimiter.getRemainingTime('email-auth') / 1000);
      toast.error(`Too many attempts. Try again in ${sec}s`);
      return;
    }
    if (!email.trim()) { toast.error(t('auth.email')); return; }
    if (!password.trim() || password.length < 6) { toast.error(t('auth.passwordMin')); return; }
    if (mode === 'signup' && !fullName.trim()) { toast.error(t('auth.fullName')); return; }

    setLoading(true);
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
        options: { data: { full_name: fullName.trim() } },
      });
      setLoading(false);
      if (error) { toast.error(error.message); }
      else { toast.success(t('auth.accountCreated')); navigate('/'); }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });
      setLoading(false);
      if (error) { toast.error(error.message); }
      else { toast.success(t('auth.welcomeBack')); navigate('/'); }
    }
  };

  // Phone OTP
  const handleSendOtp = async () => {
    if (!authLimiter.canProceed('otp-send')) {
      const sec = Math.ceil(authLimiter.getRemainingTime('otp-send') / 1000);
      toast.error(`Too many attempts. Try again in ${sec}s`);
      return;
    }
    if (!phone.trim()) { toast.error(t('auth.phone')); return; }
    if (mode === 'signup' && !fullName.trim()) { toast.error(t('auth.fullName')); return; }
    setLoading(true);
    let formattedPhone = phone.trim();
    if (formattedPhone.startsWith('0')) formattedPhone = '+964' + formattedPhone.slice(1);
    else if (!formattedPhone.startsWith('+')) formattedPhone = '+964' + formattedPhone;

    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
      options: mode === 'signup' ? { data: { full_name: fullName.trim() } } : undefined,
    });
    setLoading(false);
    if (error) { toast.error(error.message); }
    else { setStep('otp'); toast.success(t('auth.codeSentSuccess')); }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) { toast.error(t('auth.verificationCode')); return; }
    setLoading(true);
    let formattedPhone = phone.trim();
    if (formattedPhone.startsWith('0')) formattedPhone = '+964' + formattedPhone.slice(1);
    else if (!formattedPhone.startsWith('+')) formattedPhone = '+964' + formattedPhone;

    const { error } = await supabase.auth.verifyOtp({ phone: formattedPhone, token: otp.trim(), type: 'sms' });
    setLoading(false);
    if (error) { toast.error(error.message); }
    else { toast.success(t('auth.welcomeBack')); navigate('/'); }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-stretch justify-center">
      <div className="w-full min-h-screen bg-background relative flex flex-col items-center justify-center px-5 md:max-w-[480px] md:shadow-2xl md:border-x md:border-border/40">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">

        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowRight className="w-4 h-4 rotate-180" /> {t('profile.back')}
        </Link>
        <Link to="/" className="text-center mb-6 block">
          <img src={logoImg} alt="Sami Market" className="w-16 h-16 mx-auto mb-2 object-contain" />
          <h1 className="text-2xl font-bold text-foreground">Sami Market</h1>
        </Link>

        {/* Mode Toggle: Sign In / Sign Up */}
        <div className="flex bg-secondary rounded-2xl p-1 mb-5">
          <button onClick={() => { setMode('login'); setStep('form'); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${mode === 'login' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <LogIn className="w-4 h-4" /> {t('auth.signIn')}
          </button>
          <button onClick={() => { setMode('signup'); setStep('form'); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${mode === 'signup' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <UserPlus className="w-4 h-4" /> {t('auth.signUp')}
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-border p-5">
          {step === 'form' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground mb-1">
                {mode === 'signup' ? t('auth.createAccount') : t('auth.signIn')}
              </h2>

              {/* Auth method toggle: Phone / Email */}
              <div className="flex bg-secondary/60 rounded-xl p-0.5">
                <button onClick={() => setAuthMethod('phone')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${authMethod === 'phone' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                  <Phone className="w-3.5 h-3.5" /> {t('auth.phone')}
                </button>
                <button onClick={() => setAuthMethod('email')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${authMethod === 'email' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                  <Mail className="w-3.5 h-3.5" /> {t('auth.email')}
                </button>
              </div>

              {/* Name field for signup */}
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('auth.fullName')}</label>
                  <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder={t('auth.fullName')} type="text"
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              )}

              {/* Phone fields */}
              {authMethod === 'phone' && (
                <div>
                  <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('auth.phone')}</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXXX" type="tel"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </div>
              )}

              {/* Email fields */}
              {authMethod === 'email' && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('auth.email')}</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" type="email"
                        className="w-full pl-10 pr-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('auth.password')}</label>
                    <input value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type="password"
                      className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                </>
              )}

              {/* Submit button */}
              <button
                onClick={authMethod === 'phone' ? handleSendOtp : handleEmailAuth}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all disabled:opacity-50 shadow-md shadow-primary/20"
              >
                {loading ? t('common.loading') : t('auth.continue')} <ArrowRight className="w-4 h-4" />
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1 h-px bg-border" />
                <span className="text-[11px] text-muted-foreground">{t('auth.or')}</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Google */}
              <button onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-3 rounded-2xl bg-background border border-border/60 text-sm font-semibold text-foreground hover:bg-secondary/50 active:scale-[0.98] transition-all">
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                {t('auth.continueGoogle')}
              </button>
            </div>
          )}

          {/* OTP verification step */}
          {step === 'otp' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground mb-1">{t('auth.verifyCode')}</h2>
              <p className="text-sm text-muted-foreground mb-3">{t('auth.codeSent')} {phone}</p>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1.5 block">{t('auth.verificationCode')}</label>
                <input value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" type="text" maxLength={6}
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border/60 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-center tracking-[0.4em] font-mono" />
              </div>
              <button onClick={handleVerifyOtp} disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-primary-foreground font-semibold active:scale-[0.97] transition-all disabled:opacity-50 shadow-md shadow-primary/20">
                {loading ? t('common.loading') : t('auth.verifySignIn')}
              </button>
              <button onClick={() => { setStep('form'); setOtp(''); }}
                className="w-full py-2 text-xs text-muted-foreground hover:text-foreground transition-colors">
                {t('auth.changePhone')}
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mt-4 text-[11px] text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('auth.secureInfo')}</span>
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
