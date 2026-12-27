import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { SPRING_SNAPPY } from '@/components/animations/motion';

export interface RatingStarsProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  showValue?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4.5 w-4.5',
  lg: 'h-6 w-6',
};

export function RatingStars({
  value,
  size = 'md',
  interactive = false,
  onChange,
  showValue = false,
  className,
}: RatingStarsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayValue = hovered ?? value;

  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      onMouseLeave={() => interactive && setHovered(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(displayValue);
        if (!interactive) {
          return (
            <Star
              key={star}
              aria-hidden="true"
              className={cn(
                sizeMap[size],
                filled ? 'fill-accent-500 text-accent-500' : 'fill-transparent text-border-strong',
              )}
            />
          );
        }

        return (
          <motion.button
            key={star}
            type="button"
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.9 }}
            transition={SPRING_SNAPPY}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            className="cursor-pointer p-0.5 focus-visible:outline-2 focus-visible:outline-navy-700"
          >
            <Star
              className={cn(
                sizeMap[size],
                'transition-colors duration-150',
                filled ? 'fill-accent-500 text-accent-500' : 'fill-transparent text-border-strong',
              )}
            />
          </motion.button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-ink-secondary tabular-nums">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
}
