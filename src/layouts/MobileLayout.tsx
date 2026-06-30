import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { InstallBanner } from '@/components/InstallBanner';

/**
 * MobileLayout — PWA-optimized layout wrapper.
 *
 * On desktop: constrains the viewport to a 480px phone frame centered on screen with a shadow.
 * On mobile: fills the full screen with proper safe-area handling for notch and home indicator.
 */
export function MobileLayout() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-stretch justify-center">
      {/* Full screen on mobile, phone frame on desktop */}
      <div className="w-full min-h-screen bg-background relative flex flex-col md:max-w-[480px] md:shadow-2xl md:border-x md:border-border/40 md:rounded-[2rem]">
        {/* Offline banner */}
        <OfflineIndicator />

        {/* Sticky AppBar */}
        <div
          className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <Navbar />
        </div>

        {/* Scrollable main content */}
        <main className="flex-1">
          <Outlet />
        </main>

        {/* Sticky bottom navigation */}
        <div
          className="sticky bottom-0 z-50"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <BottomNav />
        </div>

        {/* Install banner */}
        <InstallBanner />
      </div>
    </div>
  );
}
