import { motion } from 'framer-motion';
import { EASE_PREMIUM } from './motion';
import { cn } from '@/utils/cn';

interface TextRevealProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
  className?: string;
}

export function TextReveal({ children, as = 'h1', delay = 0, className }: TextRevealProps) {
  const Tag = as;
  const words = children.split(' ');

  return (
    <Tag className={cn('flex flex-wrap gap-x-[0.26em] gap-y-[0.06em]', className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden py-[0.04em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '108%', opacity: 0.2 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: delay + index * 0.055,
              ease: EASE_PREMIUM,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
