import { motion } from 'framer-motion';
import { EASE_PREMIUM } from './motion';

interface LoadingScreenProps {
  label?: string;
}

export function LoadingScreen({ label = 'Preparing MarketHub' }: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-6 px-6 py-16"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <motion.span
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.8, ease: 'linear', repeat: Infinity }}
          className="absolute inset-0 rounded-2xl border border-navy-200 border-t-navy-900"
        />
        <motion.svg
          viewBox="0 0 36 36"
          fill="none"
          className="h-8 w-8 text-navy-900"
          initial={{ opacity: 0.4, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: EASE_PREMIUM, repeat: Infinity, repeatType: 'reverse' }}
        >
          <path
            d="M7 25V12.5L18 19.5L29 12.5V25"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="10" r="2.2" fill="#C86D1C" />
        </motion.svg>
      </div>
      <div className="flex flex-col items-center gap-1.5 text-center">
        <p className="font-display text-sm font-semibold tracking-wide text-navy-900">{label}</p>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-navy-400"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ duration: 0.9, delay: idx * 0.14, repeat: Infinity }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
