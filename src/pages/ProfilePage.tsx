import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, Save, ArrowLeft, User, MapPin, Phone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AvatarCropper } from '@/components/AvatarCropper';
import { FlagIcon } from '@/components/FlagIcon';

interface Profile {
  full_name: string;
  phone: string;
  avatar_url: string;
  address: string;
  city: string;
}

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, signOut, loading: authLoading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>({ full_name: '', phone: '', avatar_url: '', address: '', city: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/login'); return; }
    fetchProfile();
  }, [user, authLoading]);

  const fetchProfile = async () => {
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
    if (data) {
      setProfile({
        full_name: data.full_name || '',
        phone: data.phone || user.phone || '',
        avatar_url: data.avatar_url || '',
        address: data.address || '',
        city: data.city || '',
      });
    }
    setLoading(false);
  };

  const [cropFile, setCropFile] = useState<File | null>(null);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    if (!file.type.startsWith('image/')) { toast.error('Please select an image'); return; }
    if (file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10MB'); return; }
    setCropFile(file);
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const handleCroppedUpload = async (blob: Blob) => {
    if (!user) return;
    setCropFile(null);
    setUploading(true);

    const path = `${user.id}/avatar.webp`;
    const file = new File([blob], 'avatar.webp', { type: 'image/webp' });

    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (uploadError) { toast.error('Upload failed'); setUploading(false); return; }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const avatarUrl = `${publicUrl}?t=${Date.now()}`;
    setProfile(p => ({ ...p, avatar_url: avatarUrl }));

    await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('user_id', user.id);
    toast.success('Photo updated!');
    setUploading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: profile.full_name,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
    }).eq('user_id', user.id);
    setSaving(false);
    if (error) { toast.error('Failed to save'); } else { toast.success('Profile saved!'); }
  };

  if (loading) {
    return (
      <div className="px-5 py-16 text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="px-5 py-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" /> {t('profile.back')}
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground mb-6">{t('profile.title')}</h1>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-3xl bg-secondary border-4 border-card overflow-hidden shadow-sm">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-0 p-2 rounded-full gradient-primary text-primary-foreground cursor-pointer hover:opacity-90 transition-opacity">
              {uploading ? (
                <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarSelect} disabled={uploading} />
            </label>
          </div>
          <p className="text-sm text-muted-foreground mt-2">{t('profile.changePhoto')}</p>
        </div>

        {/* Form */}
        <div className="bg-card rounded-3xl border border-border/50 p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block flex items-center gap-1.5">
              <User className="w-4 h-4" /> Full Name
            </label>
            <input
              value={profile.full_name}
              onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
              placeholder="Your name"
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block flex items-center gap-1.5">
              <Phone className="w-4 h-4" /> Phone Number
            </label>
            <input
              value={profile.phone}
              onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
              placeholder="+1 555 123 4567"
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> Address
            </label>
            <input
              value={profile.address}
              onChange={e => setProfile(p => ({ ...p, address: e.target.value }))}
              placeholder="Street address"
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-1.5 block">City</label>
            <input
              value={profile.city}
              onChange={e => setProfile(p => ({ ...p, city: e.target.value }))}
              placeholder="Your city"
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Save className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Profile'}
          </button>

          {/* Support / Contact Admin */}
          <Link
            to="/support"
            className="w-full flex items-center justify-center gap-2 py-3.5 mt-3 rounded-2xl bg-primary/10 text-primary font-semibold hover:bg-primary/15 active:scale-[0.97] transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            {t('support.title')}
          </Link>
        </div>

        {/* Language Selector */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-muted-foreground mb-2 px-1">{t('auth.phone') === 'Phone Number' ? 'Language' : t('nav.home') === 'ماڵەوە' ? 'زمان' : 'اللغة'}</p>
          <div className="grid grid-cols-3 gap-2">
            {[{ code: 'en', name: 'English' }, { code: 'ku', name: 'کوردی' }, { code: 'ar', name: 'العربية' }].map(lang => (
              <button
                key={lang.code}
                onClick={() => {
                  i18n.changeLanguage(lang.code);
                  const dir = ['ar', 'ku'].includes(lang.code) ? 'rtl' : 'ltr';
                  document.documentElement.dir = dir;
                  document.documentElement.lang = lang.code;
                  localStorage.setItem('i18nextLng', lang.code);
                }}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border transition-all active:scale-95 ${
                  i18n.language === lang.code
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-card border-border/40 text-foreground'
                }`}
              >
                <FlagIcon code={lang.code} className="w-8 h-8 rounded-full" />
                <span className="text-[10px] font-semibold">{lang.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Admin Panel - only for admins */}
        {isAdmin && (
          <Link
            to="/admin"
            className="w-full flex items-center justify-center gap-2 py-3.5 mt-4 rounded-2xl bg-accent/10 text-accent font-semibold hover:bg-accent/15 active:scale-[0.97] transition-all border border-accent/20"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Admin Panel
          </Link>
        )}

        {/* Logout */}
        <button
          onClick={async () => { await signOut(); navigate('/'); }}
          className="w-full flex items-center justify-center gap-2 py-3.5 mt-4 rounded-2xl border border-destructive/30 text-destructive font-semibold hover:bg-destructive/5 active:scale-[0.97] transition-all"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </motion.div>

      {/* Avatar Cropper Modal */}
      {cropFile && (
        <AvatarCropper
          imageFile={cropFile}
          onCropped={handleCroppedUpload}
          onCancel={() => setCropFile(null)}
        />
      )}
    </div>
  );
}
