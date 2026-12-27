import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';
import { pageTransitionVariants } from './motion';
import { cn } from '@/utils/cn';

interface PageTransitionProps extends PropsWithChildren {
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn('w-full', className)}
    >
      {children}
    </motion.div>
  );
}
