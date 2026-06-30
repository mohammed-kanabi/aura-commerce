import { Download, X } from 'lucide-react';
import { usePWA } from '@/hooks/usePWA';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function InstallBanner() {
  const { canInstall, install } = usePWA();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="fixed bottom-20 left-4 right-4 z-[90] md:left-auto md:right-4 md:bottom-4 md:max-w-sm"
      >
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border shadow-xl">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Download className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">Install App</p>
            <p className="text-xs text-muted-foreground truncate">Add to home screen for the best experience</p>
          </div>
          <button
            onClick={() => install()}
            className="flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold gradient-primary text-primary-foreground"
          >
            Install
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="flex-shrink-0 p-1.5 rounded-full hover:bg-secondary transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
