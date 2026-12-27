import type { PropsWithChildren } from 'react';
import { MotionConfig } from 'framer-motion';
import { EASE_PREMIUM } from './motion';

export function MotionProvider({ children }: PropsWithChildren) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: EASE_PREMIUM }}>
      {children}
    </MotionConfig>
  );
}
