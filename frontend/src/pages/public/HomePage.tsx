import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Layers,
  Lock,
  Package,
  Search,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import {
  EASE_PREMIUM,
  MagneticButton,
  PageTransition,
  ParallaxLayer,
  RevealOnScroll,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from '@/components/animations';
import { ProductCard } from '@/components/common/ProductCard';
import { ProductArtwork } from '@/components/common/ProductArtwork';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Button, Card, ProductCardSkeleton, Skeleton } from '@/components/ui';
import { useCategories, useProducts } from '@/hooks/useCatalog';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { ROUTES } from '@/constants/routes';

export function HomePage() {
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const user = useAuthStore((s) => s.user);
  const { data: categories, isLoading: catsLoading, isError: catsError, error: catsErr, refetch: refetchCats } =
    useCategories();
  const {
    data: featured,
    isLoading: prodLoading,
    isError: prodError,
    error: prodErr,
    refetch: refetchProds,
  } = useProducts({ sortBy: 'createdAt', direction: 'desc', page: 0, size: 8 });

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories?.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const showcaseItems = featured?.items?.slice(0, 2) ?? [];

  return (
    <PageTransition>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-navy-800/30 bg-navy-900 text-white">
        <div aria-hidden="true" className="editorial-grid-dark pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 right-[-8%] h-[28rem] w-[28rem] rounded-full bg-accent-500/8 blur-3xl"
        />

        <div className="container-page relative z-10 grid items-center gap-12 py-18 lg:grid-cols-12 lg:py-26">
          <div className="space-y-6 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-navy-100"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-accent-300" />
              <span>Verified Multi-Vendor Commerce</span>
            </motion.div>

            <TextReveal
              as="h1"
              delay={0.08}
              className="font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.6rem]"
            >
              Discover curated goods from independent sellers.
            </TextReveal>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EASE_PREMIUM }}
              className="max-w-xl text-base leading-relaxed text-navy-200 sm:text-lg"
            >
              Shop across approved storefronts in a single cart with automatic seller-order
              splitting, live inventory reservation, and verified-purchase reviews.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.4, ease: EASE_PREMIUM }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <MagneticButton>
                <Link to={ROUTES.PRODUCTS}>
                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Explore Marketplace
                  </Button>
                </Link>
              </MagneticButton>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setSearchOpen(true)}
                leftIcon={<Search className="h-4 w-4" />}
                className="border-white/25 bg-white/8 text-white hover:border-white/45 hover:bg-white/14"
              >
                Quick Search
              </Button>
            </motion.div>
          </div>

          {/* Right: Live Parallax Product Spotlight or Architectural Cards */}
          <div className="relative lg:col-span-5">
            <ParallaxLayer offset={-28}>
              <div className="grid gap-4 sm:grid-cols-2">
                {showcaseItems.length > 0 ? (
                  showcaseItems.map((item, idx) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.id}`}
                      className={`group overflow-hidden rounded-2xl border border-white/14 bg-white/6 p-3 transition-colors hover:border-accent-300/60 hover:bg-white/10 ${
                        idx === 1 ? 'sm:mt-8' : ''
                      }`}
                    >
                      <ProductArtwork
                        name={item.name}
                        sku={item.sku}
                        categoryLabel={categoryMap.get(item.categoryId)}
                        seed={item.id}
                        className="rounded-xl"
                      />
                      <div className="mt-3 px-1">
                        <p className="truncate font-display text-sm font-bold text-white">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-navy-300">{item.storeName}</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <>
                    <div className="overflow-hidden rounded-2xl border border-white/14 bg-white/6 p-3">
                      <ProductArtwork
                        name="Curated Electronics"
                        categoryLabel="Electronics"
                        sku="MULTI-VENDOR"
                        seed={2}
                        className="rounded-xl"
                      />
                      <p className="mt-3 px-1 font-display text-xs font-semibold text-navy-100">
                        Approved Sellers Only
                      </p>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-white/14 bg-white/6 p-3 sm:mt-8">
                      <ProductArtwork
                        name="Split Fulfillment"
                        categoryLabel="Bag"
                        sku="CHECKOUT"
                        seed={3}
                        className="rounded-xl"
                      />
                      <p className="mt-3 px-1 font-display text-xs font-semibold text-navy-100">
                        Live Stock Locking
                      </p>
                    </div>
                  </>
                )}
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-border bg-surface">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Store, title: 'Approved Storefronts', desc: 'Every vendor is reviewed before listing.' },
            { icon: Layers, title: 'Smart Order Splitting', desc: 'One cart splits cleanly per seller.' },
            { icon: Lock, title: 'Inventory Protection', desc: 'Transactional stock locks prevent oversells.' },
            { icon: Truck, title: 'Package Tracking', desc: 'Multi-package carrier tracking per order.' },
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-navy-900">{feature.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{feature.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-16 sm:py-20">
        <RevealOnScroll>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-accent-600 uppercase">
                Browse by Department
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                Marketplace Categories
              </h2>
            </div>
            <Link to={ROUTES.CATEGORIES}>
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                All Categories
              </Button>
            </Link>
          </div>
        </RevealOnScroll>

        {catsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : catsError ? (
          <ErrorState title="Could not load categories" error={catsErr} onRetry={() => refetchCats()} />
        ) : categories && categories.length > 0 ? (
          <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((cat) => (
              <StaggerItem key={cat.id}>
                <Link to={`${ROUTES.PRODUCTS}?categoryId=${cat.id}`} className="group block h-full">
                  <Card interactive className="flex h-full flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-navy-900 transition-colors group-hover:text-accent-700">
                        {cat.name}
                      </h3>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700 transition-all group-hover:translate-x-0.5 group-hover:bg-navy-900 group-hover:text-white">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {cat.description || 'Explore curated products in this category.'}
                    </p>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        ) : (
          <EmptyState
            icon={Layers}
            title="No categories published yet"
            description="Once an administrator creates marketplace categories, they will appear here automatically."
          />
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="border-t border-border bg-surface-subtle/60 py-16 sm:py-20">
        <div className="container-page">
          <RevealOnScroll>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.16em] text-accent-600 uppercase">
                  Latest Arrivals
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                  Featured Products
                </h2>
              </div>
              <Link to={ROUTES.PRODUCTS}>
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View Full Catalog
                </Button>
              </Link>
            </div>
          </RevealOnScroll>

          {prodLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : prodError ? (
            <ErrorState
              title="Could not load products"
              error={prodErr}
              onRetry={() => refetchProds()}
            />
          ) : featured && featured.items.length > 0 ? (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.items.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard
                    product={product}
                    categoryName={categoryMap.get(product.categoryId)}
                  />
                </StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            <EmptyState
              icon={Package}
              title="Catalog is currently empty"
              description="Active products published by approved sellers will appear here automatically."
              action={
                <Link to={ROUTES.PRODUCTS}>
                  <Button variant="outline" size="sm">
                    Refresh Catalog
                  </Button>
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* EDITORIAL SELLER CTA BAND */}
      <section className="container-page py-16 sm:py-22">
        <RevealOnScroll>
          <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-7 py-12 text-white shadow-lg sm:px-12 sm:py-16">
            <div aria-hidden="true" className="editorial-grid-dark pointer-events-none absolute inset-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -bottom-20 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl"
            />
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <p className="text-xs font-bold tracking-[0.18em] text-accent-300 uppercase">
                  Grow With MarketHub
                </p>
                <h2 className="font-display text-3xl leading-tight font-extrabold text-white sm:text-4xl">
                  Launch your storefront and reach every shopper on MarketHub.
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-navy-200 sm:text-base">
                  Create a customer account, submit your seller application, and start managing
                  products, locked inventory levels, and multi-package dispatches as soon as an
                  admin approves your store.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Link
                  to={
                    user
                      ? user.role === 'SELLER'
                        ? ROUTES.SELLER.DASHBOARD
                        : user.role === 'ADMIN'
                          ? ROUTES.ADMIN.DASHBOARD
                          : ROUTES.CUSTOMER.PROFILE
                      : ROUTES.REGISTER
                  }
                >
                  <Button
                    variant="accent"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {user?.role === 'SELLER'
                      ? 'Open Seller Studio'
                      : user?.role === 'CUSTOMER'
                        ? 'Apply as Seller'
                        : 'Create Account'}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </PageTransition>
  );
}
