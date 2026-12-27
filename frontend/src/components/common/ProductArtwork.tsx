import { useEffect, useState } from 'react';
import {
  Armchair,
  BookOpen,
  Cpu,
  Dumbbell,
  Headphones,
  Home,
  Laptop,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Watch,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils/cn';

// Real studio product photos stored under public/images/products/, keyed by SKU.
// Any SKU not in this map (or whose image fails to load) gracefully falls back
// to the editorial navy-ivory-brass icon tile.
export const PRODUCT_IMAGE_BY_SKU: Record<string, string> = {
  'MH-EL-1001': '/images/products/aerobook-14-ultrabook.jpg',
  'MH-EL-1002': '/images/products/velotab-pro-11.jpg',
  'MH-EL-1003': '/images/products/chronos-smart-watch-s2.jpg',
  'MH-AU-2001': '/images/products/quietwave-anc-headphones.jpg',
  'MH-AU-2002': '/images/products/pulsedock-100w-gan-charger.jpg',
  'MH-AU-2003': '/images/products/tactilekey-75-keyboard.jpg',
  'MH-HO-3001': '/images/products/lumabar-monitor-light.jpg',
  'MH-HO-3002': '/images/products/meridian-desk-stand.jpg',
};

export function getProductImageUrl(sku?: string): string | undefined {
  if (!sku) return undefined;
  return PRODUCT_IMAGE_BY_SKU[sku.toUpperCase()];
}

const PALETTES = [
  { bg: 'from-navy-900 via-navy-800 to-navy-700', ring: 'border-white/15', icon: 'text-white', accent: 'bg-accent-400', label: 'text-navy-100' },
  { bg: 'from-[#162238] via-[#1E2F4C] to-[#273B5E]', ring: 'border-white/15', icon: 'text-accent-300', accent: 'bg-white/70', label: 'text-navy-100' },
  { bg: 'from-[#ECEFF4] via-[#F4F6F9] to-[#E2E8F0]', ring: 'border-navy-200', icon: 'text-navy-900', accent: 'bg-accent-600', label: 'text-navy-700' },
  { bg: 'from-[#FBF4EC] via-[#FDF8F2] to-[#F4E6D6]', ring: 'border-accent-300/60', icon: 'text-navy-900', accent: 'bg-navy-900', label: 'text-accent-700' },
  { bg: 'from-[#0E1829] via-[#172640] to-[#1F3354]', ring: 'border-white/12', icon: 'text-white', accent: 'bg-accent-500', label: 'text-navy-200' },
] as const;

const ICON_RULES: Array<{ test: RegExp; icon: LucideIcon }> = [
  { test: /audio|headphone|speaker|sound|ear/i, icon: Headphones },
  { test: /keyboard|mouse|pc|laptop|computer|monitor/i, icon: Laptop },
  { test: /phone|mobile|tablet/i, icon: Smartphone },
  { test: /elect|tech|gadget|chip|hardware/i, icon: Cpu },
  { test: /watch|time|wear/i, icon: Watch },
  { test: /cloth|fashion|apparel|shirt|wear/i, icon: Shirt },
  { test: /home|living|decor|kitchen/i, icon: Home },
  { test: /furnit|chair|desk|sofa/i, icon: Armchair },
  { test: /book|read|station/i, icon: BookOpen },
  { test: /sport|fit|gym/i, icon: Dumbbell },
  { test: /beauty|skin|care/i, icon: Sparkles },
  { test: /bag|travel|access/i, icon: ShoppingBag },
];

function pickIcon(label: string): LucideIcon {
  for (const rule of ICON_RULES) {
    if (rule.test.test(label)) return rule.icon;
  }
  return Package;
}

function hashSeed(input: string | number): number {
  const str = String(input);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

interface ProductArtworkProps {
  name: string;
  sku?: string;
  categoryLabel?: string;
  seed?: string | number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ProductArtwork({
  name,
  sku,
  categoryLabel,
  seed,
  className,
  size = 'md',
}: ProductArtworkProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = getProductImageUrl(sku);

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  if (imageUrl && !imageError) {
    return (
      <div
        className={cn(
          'relative flex w-full items-center justify-center overflow-hidden bg-[#F2F4F8]',
          size === 'sm' ? 'h-20 w-20 rounded-xl' : size === 'lg' ? 'aspect-[4/3] rounded-2xl' : 'aspect-[4/3]',
          className,
        )}
      >
        <img
          src={imageUrl}
          alt={name}
          loading={size === 'lg' ? 'eager' : 'lazy'}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {size !== 'sm' && sku && (
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-navy-900/72 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-white/95 uppercase backdrop-blur-xs">
            {sku}
          </span>
        )}
      </div>
    );
  }

  const palette = PALETTES[hashSeed(seed ?? name) % PALETTES.length];
  const Icon = pickIcon(`${categoryLabel ?? ''} ${name}`);

  return (
    <div
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br',
        palette.bg,
        size === 'sm' ? 'h-20 w-20 rounded-xl' : size === 'lg' ? 'aspect-[4/3] rounded-2xl' : 'aspect-[4/3]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full border',
          palette.ring,
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full border',
          palette.ring,
        )}
      />

      {size !== 'sm' && (
        <div
          aria-hidden="true"
          className={cn('absolute top-4 left-4 h-1.5 w-8 rounded-full opacity-90', palette.accent)}
        />
      )}

      <Icon
        aria-hidden="true"
        strokeWidth={1.5}
        className={cn(
          'relative z-10 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3',
          palette.icon,
          size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-20 w-20' : 'h-14 w-14',
        )}
      />

      {size !== 'sm' && sku && (
        <span
          className={cn(
            'absolute right-4 bottom-3.5 font-mono text-[10px] font-semibold tracking-widest uppercase opacity-70',
            palette.label,
          )}
        >
          {sku}
        </span>
      )}
    </div>
  );
}
