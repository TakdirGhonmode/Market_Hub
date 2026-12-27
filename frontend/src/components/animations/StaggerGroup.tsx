import type { PropsWithChildren } from 'react';
import { motion } from 'framer-motion';
import { fadeUpVariants, VIEWPORT_ONCE } from './motion';
import { cn } from '@/utils/cn';

interface StaggerGroupProps extends PropsWithChildren {
  stagger?: number;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

export function StaggerGroup({
  children,
  stagger = 0.065,
  delay = 0.03,
  immediate = false,
  className,
}: StaggerGroupProps) {
  const variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  if (immediate) {
    return (
      <motion.div variants={variants} initial="hidden" animate="visible" className={cn(className)}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends PropsWithChildren {
  className?: string;
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div variants={fadeUpVariants} className={cn(className)}>
      {children}
    </motion.div>
  );
}
