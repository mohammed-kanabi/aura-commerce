import { motion, AnimatePresence } from 'framer-motion';
import { Users, Phone, MapPin, Search, Edit, X, Save, Shield, Ban, Trash2, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { formatPrice } from '@/store/currency';
import { toast } from 'sonner';

interface CustomerProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  avatar_url: string | null;
  banned: boolean;
  created_at: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'user';
}

const gradients = [
  'from-emerald-500 to-teal-600',
  'from-blue-500 to-indigo-600',
  'from-violet-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editRole, setEditRole] = useState<'user' | 'admin'>('user');
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'user' | 'admin'>('user');
  const [creating, setCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as CustomerProfile[];
    },
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['admin-user-roles'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_roles').select('*');
      if (error) throw error;
      return (data || []) as UserRole[];
    },
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders-for-customers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('orders').select('user_id, total');
      if (error) throw error;
      return data || [];
    },
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async ({ userId, full_name, phone, city }: { userId: string; full_name: string; phone: string; city: string }) => {
      const { error } = await supabase.from('profiles').update({ full_name, phone, city }).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('Customer updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  // Update role mutation
  const updateRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      await supabase.from('user_roles').delete().eq('user_id', userId);
      if (role !== 'user') {
        const { error } = await supabase.from('user_roles').insert({ user_id: userId, role });
        if (error) throw error;
      }
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-user-roles'] }); toast.success('Role updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  // Ban/unban user
  const toggleBan = useMutation({
    mutationFn: async ({ userId, banned }: { userId: string; banned: boolean }) => {
      const { error } = await supabase.from('profiles').update({ banned }).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('User updated'); },
    onError: (e: any) => toast.error(e.message),
  });

  // Delete user (removes profile — auth user remains but can't access data)
  const deleteUser = useMutation({
    mutationFn: async (userId: string) => {
      await supabase.from('user_roles').delete().eq('user_id', userId);
      await supabase.from('orders').delete().eq('user_id', userId);
      const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('User deleted'); },
    onError: (e: any) => toast.error(e.message),
  });

  const getUserRole = (userId: string): string => {
    const r = roles.find(r => r.user_id === userId);
    return r?.role || 'user';
  };

  const openEdit = (c: CustomerProfile) => {
    setEditingId(c.user_id);
    setEditName(c.full_name || '');
    setEditPhone(c.phone || '');
    setEditCity(c.city || '');
    setEditRole(getUserRole(c.user_id) as any);
  };

  const saveEdit = (userId: string) => {
    updateProfile.mutate({ userId, full_name: editName, phone: editPhone, city: editCity });
    updateRole.mutate({ userId, role: editRole });
    setEditingId(null);
  };

  const createUser = async () => {
    if (!newEmail.trim() && !newPhone.trim()) { toast.error('Enter email or phone'); return; }
    if (!newPassword.trim() || newPassword.length < 6) { toast.error('Password must be 6+ characters'); return; }
    setCreating(true);

    let email = newEmail.trim();
    // If phone-only, create pseudo-email
    if (!email && newPhone.trim()) {
      let formatted = newPhone.trim().replace(/\s/g, '');
      if (formatted.startsWith('0')) formatted = '964' + formatted.slice(1);
      else if (formatted.startsWith('+')) formatted = formatted.slice(1);
      email = `${formatted}@phone.samimarket.app`;
    }

    // Use Supabase auth admin API via service role isn't available from client
    // Instead, sign up normally
    const { data, error } = await supabase.auth.signUp({
      email,
      password: newPassword.trim(),
      options: { data: { full_name: newName.trim(), phone: newPhone.trim() } },
    });

    if (error) {
      toast.error(error.message);
      setCreating(false);
      return;
    }

    // If admin role selected, add it
    if (data.user && newRole === 'admin') {
      await supabase.from('user_roles').insert({ user_id: data.user.id, role: 'admin' });
    }

    setCreating(false);
    setShowCreate(false);
    setNewName(''); setNewPhone(''); setNewEmail(''); setNewPassword(''); setNewRole('user');
    queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    toast.success('User created!');
  };

  const customerStats = (userId: string) => {
    const userOrders = orders.filter(o => o.user_id === userId);
    return { orderCount: userOrders.length, totalSpent: userOrders.reduce((s, o) => s + Number(o.total), 0) };
  };

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    return (c.full_name || '').toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q) || (c.city || '').toLowerCase().includes(q);
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{customers.length} registered</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all">
          <Users className="w-3.5 h-3.5" /> Create User
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..."
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-card border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-xl font-bold text-foreground">{customers.length}</p>
          <p className="text-[10px] text-muted-foreground">Customers</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-xl font-bold text-foreground">{orders.length}</p>
          <p className="text-[10px] text-muted-foreground">Orders</p>
        </div>
        <div className="bg-card rounded-2xl border border-border/50 p-4 text-center">
          <p className="text-xl font-bold text-foreground">{formatPrice(totalRevenue)}</p>
          <p className="text-[10px] text-muted-foreground">Revenue</p>
        </div>
      </div>

      {/* Customer list */}
      <div className="space-y-2.5">
        {filtered.map((c, i) => {
          const stats = customerStats(c.user_id);
          const role = getUserRole(c.user_id);
          const isEditing = editingId === c.user_id;

          return (
            <div key={c.id} className="bg-card rounded-2xl border border-border/40 overflow-hidden">
              {/* Customer row */}
              <div className="flex items-center gap-3 p-3.5">
                {c.avatar_url ? (
                  <img src={c.avatar_url} alt="" className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradients[i % gradients.length]} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                    {(c.full_name || '?').charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground truncate">{c.full_name || 'No name'}</p>
                    {role === 'admin' && <span className="px-1.5 py-0.5 rounded-md bg-accent/10 text-accent text-[9px] font-bold">ADMIN</span>}
                    {c.banned && <span className="px-1.5 py-0.5 rounded-md bg-destructive/10 text-destructive text-[9px] font-bold">BANNED</span>}
                  </div>
                  <p className="text-[11px] text-muted-foreground">{c.phone || c.city || '—'}</p>
                </div>
                <div className="text-end flex-shrink-0">
                  <p className="text-xs font-bold text-foreground">{stats.orderCount} orders</p>
                  <p className="text-[10px] text-muted-foreground">{formatPrice(stats.totalSpent)}</p>
                </div>
                <button onClick={() => isEditing ? setEditingId(null) : openEdit(c)}
                  className="p-2 rounded-xl hover:bg-secondary transition-colors flex-shrink-0">
                  {isEditing ? <X className="w-4 h-4 text-muted-foreground" /> : <Edit className="w-4 h-4 text-muted-foreground" />}
                </button>
                <button onClick={() => toggleBan.mutate({ userId: c.user_id, banned: !c.banned })}
                  className={`p-2 rounded-xl transition-colors flex-shrink-0 ${c.banned ? 'hover:bg-success/10 text-success' : 'hover:bg-warning/10 text-warning'}`}
                  title={c.banned ? 'Unban user' : 'Ban user'}>
                  {c.banned ? <UserCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                </button>
                <button onClick={() => { if (confirm('Delete this user permanently?')) deleteUser.mutate(c.user_id); }}
                  className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors flex-shrink-0"
                  title="Delete user">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Edit form */}
              {isEditing && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="overflow-hidden border-t border-border/40">
                  <div className="p-4 bg-secondary/20 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Name</label>
                        <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Full name"
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Phone</label>
                        <input value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="Phone"
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">City</label>
                        <input value={editCity} onChange={e => setEditCity(e.target.value)} placeholder="City"
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-muted-foreground mb-1 block flex items-center gap-1"><Shield className="w-3 h-3" /> Role</label>
                        <select value={editRole} onChange={e => setEditRole(e.target.value as any)}
                          className="w-full px-3 py-2 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </div>
                    <button onClick={() => saveEdit(c.user_id)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl gradient-primary text-primary-foreground text-xs font-bold active:scale-95 transition-all">
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-12 text-center">
            <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No customers found</p>
          </div>
        )}
      </div>

      {/* Create User Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-md"
            onClick={() => setShowCreate(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="bg-card rounded-2xl border border-border/60 p-5 w-full max-w-sm shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-foreground">Create User</h2>
                <button onClick={() => setShowCreate(false)} className="p-2 rounded-lg hover:bg-secondary"><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Full Name</label>
                  <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Customer name"
                    className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Email (or leave empty for phone)</label>
                  <input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="user@email.com" type="email"
                    className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Phone Number</label>
                  <input value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="07XX XXX XXXX"
                    className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground mb-1 block">Password</label>
                  <input value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" type="password"
                    className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground mb-1 block flex items-center gap-1"><Shield className="w-3 h-3" /> Role</label>
                  <select value={newRole} onChange={e => setNewRole(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-background border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <button onClick={createUser} disabled={creating}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-primary text-primary-foreground text-sm font-bold active:scale-95 transition-all disabled:opacity-50">
                  <Save className="w-4 h-4" /> {creating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
