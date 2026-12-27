import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, ShoppingBag, Store } from 'lucide-react';
import type { ProductView } from '@/types/api';
import { ProductArtwork } from '@/components/common/ProductArtwork';
import { formatCurrency } from '@/utils/formatCurrency';
import { productDetailPath, ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store/authStore';
import { useAddToCart } from '@/hooks/useCart';
import { SPRING_SNAPPY } from '@/components/animations/motion';
import { cn } from '@/utils/cn';

interface ProductCardProps {
  product: ProductView;
  categoryName?: string;
  className?: string;
}

export function ProductCard({ product, categoryName, className }: ProductCardProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToCart = useAddToCart();
  const [justAdded, setJustAdded] = useState(false);

  const canBuy = !user || user.role === 'CUSTOMER';

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate(ROUTES.LOGIN, { state: { from: productDetailPath(product.id) } });
      return;
    }

    if (user.role !== 'CUSTOMER') return;

    addToCart.mutate(
      { productId: product.id, quantity: 1 },
      {
        onSuccess: () => {
          setJustAdded(true);
          window.setTimeout(() => setJustAdded(false), 1600);
        },
      },
    );
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -4 }}
      transition={SPRING_SNAPPY}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-shadow duration-300 hover:border-navy-200 hover:shadow-md',
        className,
      )}
    >
      <Link to={productDetailPath(product.id)} className="relative block overflow-hidden">
        <ProductArtwork
          name={product.name}
          sku={product.sku}
          categoryLabel={categoryName}
          seed={product.id}
        />
        {categoryName && (
          <span className="absolute top-3 right-3 rounded-full border border-white/40 bg-surface/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-navy-900 backdrop-blur-xs">
            {categoryName}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
          <Store className="h-3 w-3 text-accent-600" aria-hidden="true" />
          <span className="truncate">{product.storeName}</span>
        </div>

        <Link to={productDetailPath(product.id)} className="mt-1.5 block">
          <h3 className="line-clamp-2 font-display text-base leading-snug font-bold text-navy-900 transition-colors group-hover:text-accent-700">
            {product.name}
          </h3>
        </Link>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="font-display text-lg font-extrabold text-navy-900 tabular-nums">
            {formatCurrency(product.price)}
          </span>

          {canBuy ? (
            <motion.button
              type="button"
              onClick={handleAdd}
              disabled={addToCart.isPending}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              aria-label={`Add ${product.name} to cart`}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors disabled:opacity-60',
                justAdded
                  ? 'bg-success-600 text-white'
                  : 'bg-navy-900 text-white hover:bg-navy-800',
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {addToCart.isPending ? (
                  <motion.span
                    key="loading"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  </motion.span>
                ) : justAdded ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Added
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Add
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ) : (
            <Link
              to={productDetailPath(product.id)}
              className="text-xs font-semibold text-navy-700 hover:text-accent-600"
            >
              Details &rarr;
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
