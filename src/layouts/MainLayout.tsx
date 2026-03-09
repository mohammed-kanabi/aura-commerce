import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16 pb-20 md:pb-8">
        <Outlet />
      </main>
      <footer className="hidden md:block border-t border-border bg-card/80 backdrop-blur-sm py-4">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} All rights reserved to <span className="font-semibold text-foreground">Mantk Group</span>
          </p>
        </div>
      </footer>
      <BottomNav />
    </div>
  );
}
