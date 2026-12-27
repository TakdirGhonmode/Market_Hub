import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';
import { EASE_PREMIUM, VIEWPORT_ONCE } from './motion';
import { cn } from '@/utils/cn';

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface RevealOnScrollProps extends PropsWithChildren {
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
}

export function RevealOnScroll({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.58,
  distance = 22,
  className,
}: RevealOnScrollProps) {
  const offset =
    direction === 'up'
      ? { y: distance }
      : direction === 'down'
        ? { y: -distance }
        : direction === 'left'
          ? { x: distance }
          : direction === 'right'
            ? { x: -distance }
            : {};

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: EASE_PREMIUM }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
