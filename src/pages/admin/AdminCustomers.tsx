import { motion } from 'framer-motion';
import { Users, Mail, Phone, MapPin } from 'lucide-react';

const customers = [
  { id: 1, name: 'Sarah Johnson', phone: '+1 555-0123', email: 'sarah@email.com', city: 'Portland', orders: 12, spent: '$342.50' },
  { id: 2, name: 'Mike Chen', phone: '+1 555-0456', email: 'mike@email.com', city: 'Austin', orders: 8, spent: '$198.20' },
  { id: 3, name: 'Emily Davis', phone: '+1 555-0789', email: 'emily@email.com', city: 'Seattle', orders: 15, spent: '$456.80' },
  { id: 4, name: 'James Wilson', phone: '+1 555-0321', email: 'james@email.com', city: 'Denver', orders: 5, spent: '$89.90' },
  { id: 5, name: 'Lisa Brown', phone: '+1 555-0654', email: 'lisa@email.com', city: 'Phoenix', orders: 20, spent: '$612.30' },
];

export default function AdminCustomers() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Customers</h1>
        <p className="text-muted-foreground">{customers.length} registered customers</p>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Phone</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground hidden md:table-cell">City</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Orders</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Total Spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, i) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground hidden md:table-cell">{c.phone}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground hidden md:table-cell">{c.city}</td>
                  <td className="py-3 px-4 text-sm font-medium text-foreground">{c.orders}</td>
                  <td className="py-3 px-4 text-sm font-bold text-foreground">{c.spent}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
