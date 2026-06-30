import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { FlagIcon } from '@/components/FlagIcon';
import { Globe } from 'lucide-react';

const languages = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'ku', name: 'Kurdish', native: 'کوردی' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
];

const LANG_CHOSEN_KEY = 'sami-market-lang-chosen';

export function LanguagePicker() {
  const { i18n } = useTranslation();
  const [show, setShow] = useState(() => !localStorage.getItem(LANG_CHOSEN_KEY));

  const selectLanguage = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem(LANG_CHOSEN_KEY, code);
    setShow(false);
  };

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] bg-background flex items-center justify-center px-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 25 }}
          className="w-full max-w-sm"
        >
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center">
              <Globe className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-foreground text-center mb-1">
            Choose Language
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            زمان هەڵبژێرە • اختر اللغة
          </p>

          {/* Language options */}
          <div className="space-y-3">
            {languages.map(lang => (
              <button
                key={lang.code}
                onClick={() => selectLanguage(lang.code)}
                className="w-full flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 active:scale-[0.97] transition-all"
              >
                <FlagIcon code={lang.code} className="w-10 h-10 rounded-full ring-1 ring-border/40 shadow-sm" />
                <div className="flex-1 text-start">
                  <span className="text-[15px] font-semibold text-foreground block">{lang.native}</span>
                  <span className="text-xs text-muted-foreground">{lang.name}</span>
                </div>
                <svg className="w-5 h-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
