import { useState, useEffect } from 'react';
import { Camera, Save, User, MapPin, Phone, X, ShoppingBag, MessageCircle, LifeBuoy, LogOut, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { motion, AnimatePresence } from 'framer-motion';

interface Profile {
  full_name: string;
  phone: string;
  avatar_url: string;
  address: string;
  city: string;
}

const menuItems = [
  { to: '/track-order', icon: ShoppingBag, label: 'My Orders', color: 'text-primary' },
  { to: '/feedback', icon: MessageCircle, label: 'Send Feedback', color: 'text-accent' },
  { to: '/support', icon: LifeBuoy, label: 'Support', color: 'text-warning' },
];

export function ProfileSidebar({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile>({ full_name: '', phone: '', avatar_url: '', address: '', city: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (user && open) fetchProfile();
  }, [user, open]);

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

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !user) return;
    const file = e.target.files[0];
    if (!file.type.startsWith('image/')) { toast.error('Please select an image'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }

    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${user.id}/avatar.${ext}`;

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
    if (error) { toast.error('Failed to save'); } else { toast.success('Profile saved!'); setEditing(false); }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[400px] p-0 bg-background border-l border-border overflow-y-auto">
        {/* Header with gradient */}
        <div className="relative">
          <div className="h-32 gradient-primary rounded-b-[2rem] relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-4 right-8 w-20 h-20 rounded-full bg-primary-foreground/20" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 rounded-full bg-primary-foreground/10" />
            </div>
          </div>

          {/* Avatar */}
          <div className="absolute -bottom-14 left-1/2 -translate-x-1/2">
            <div className="relative">
              <div className="w-28 h-28 rounded-full border-4 border-background bg-secondary overflow-hidden shadow-lg">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-muted">
                    <User className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
              </div>
              <label className="absolute bottom-1 right-1 p-2 rounded-full bg-primary text-primary-foreground cursor-pointer shadow-md hover:scale-110 transition-transform">
                {uploading ? (
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        {/* Name & Info */}
        <div className="pt-16 pb-4 text-center px-6">
          <h2 className="text-xl font-bold text-foreground">{profile.full_name || 'Welcome!'}</h2>
          <p className="text-sm text-muted-foreground">{profile.phone || user?.phone || ''}</p>
        </div>

        {/* Quick Menu */}
        <div className="px-4 mb-4">
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {menuItems.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 hover:bg-secondary/50 transition-colors ${
                  i < menuItems.length - 1 ? 'border-b border-border' : ''
                }`}
              >
                <div className={`p-2 rounded-xl bg-secondary ${item.color}`}>
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        {/* Profile Form */}
        <div className="px-4 mb-4">
          <div className="bg-card rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">Profile Details</h3>
              {!editing && (
                <button onClick={() => setEditing(true)} className="text-xs font-medium text-primary hover:underline">
                  Edit
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {editing ? (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name</label>
                    <input
                      value={profile.full_name}
                      onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone</label>
                    <input
                      value={profile.phone}
                      onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
                      placeholder="+964 7XX XXX XXXX"
                      className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Address</label>
                    <input
                      value={profile.address}
                      onChange={e => setProfile(p => ({ ...p, address: e.target.value }))}
                      placeholder="Street address"
                      className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">City</label>
                    <input
                      value={profile.city}
                      onChange={e => setProfile(p => ({ ...p, city: e.target.value }))}
                      placeholder="Your city"
                      className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => setEditing(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-secondary transition-colors">
                      Cancel
                    </button>
                    <button onClick={handleSave} disabled={saving}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
                      <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="display" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  {[
                    { icon: User, label: 'Name', value: profile.full_name },
                    { icon: Phone, label: 'Phone', value: profile.phone },
                    { icon: MapPin, label: 'Address', value: profile.address },
                    { icon: MapPin, label: 'City', value: profile.city },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
                        <p className="text-sm font-medium text-foreground truncate">{item.value || '—'}</p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sign Out */}
        <div className="px-4 pb-8">
          <button
            onClick={() => { signOut(); setOpen(false); }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-destructive/20 text-destructive font-medium hover:bg-destructive/5 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
