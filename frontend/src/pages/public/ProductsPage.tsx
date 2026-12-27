import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { PageTransition, StaggerGroup, StaggerItem } from '@/components/animations';
import { ProductCard } from '@/components/common/ProductCard';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import {
  Badge,
  Button,
  Drawer,
  Input,
  Pagination,
  ProductCardSkeleton,
  Select,
} from '@/components/ui';
import { useCategories, useProducts } from '@/hooks/useCatalog';
import { APP_CONFIG } from '@/constants/config';
import type { ProductSortField, SortDirection } from '@/types/api';

type SortOptionKey = 'newest' | 'price_asc' | 'price_desc' | 'name_asc';

const SORT_PRESETS: Record<SortOptionKey, { label: string; sortBy: ProductSortField; direction: SortDirection }> = {
  newest: { label: 'Newest First', sortBy: 'createdAt', direction: 'desc' },
  price_asc: { label: 'Price: Low to High', sortBy: 'price', direction: 'asc' },
  price_desc: { label: 'Price: High to Low', sortBy: 'price', direction: 'desc' },
  name_asc: { label: 'Name: A to Z', sortBy: 'name', direction: 'asc' },
};

function deriveSortKey(sortBy: string | null, direction: string | null): SortOptionKey {
  if (sortBy === 'price' && direction === 'asc') return 'price_asc';
  if (sortBy === 'price' && direction === 'desc') return 'price_desc';
  if (sortBy === 'name') return 'name_asc';
  return 'newest';
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const q = searchParams.get('q') ?? '';
  const categoryIdRaw = searchParams.get('categoryId');
  const categoryId = categoryIdRaw ? Number(categoryIdRaw) : undefined;
  const minPriceRaw = searchParams.get('minPrice');
  const maxPriceRaw = searchParams.get('maxPrice');
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;
  const page = Math.max(0, Number(searchParams.get('page') ?? 0) || 0);
  const sortKey = deriveSortKey(searchParams.get('sortBy'), searchParams.get('direction'));
  const sortConfig = SORT_PRESETS[sortKey];

  const [draftQ, setDraftQ] = useState(q);
  const [draftMin, setDraftMin] = useState(minPriceRaw ?? '');
  const [draftMax, setDraftMax] = useState(maxPriceRaw ?? '');

  useEffect(() => {
    setDraftQ(q);
  }, [q]);

  useEffect(() => {
    setDraftMin(minPriceRaw ?? '');
    setDraftMax(maxPriceRaw ?? '');
  }, [minPriceRaw, maxPriceRaw]);

  const { data: categories } = useCategories();
  const { data, isLoading, isFetching, isError, error, refetch } = useProducts({
    q: q || undefined,
    categoryId: categoryId && Number.isFinite(categoryId) ? categoryId : undefined,
    minPrice: minPrice !== undefined && Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: maxPrice !== undefined && Number.isFinite(maxPrice) ? maxPrice : undefined,
    sortBy: sortConfig.sortBy,
    direction: sortConfig.direction,
    page,
    size: APP_CONFIG.defaultPageSize,
  });

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    categories?.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const updateParams = (updates: Record<string, string | null | undefined>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === undefined || v === '') next.delete(k);
      else next.set(k, v);
    });
    if (resetPage) next.set('page', '0');
    setSearchParams(next);
  };

  const handleApplySearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: draftQ.trim() || null });
  };

  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: draftMin.trim() || null,
      maxPrice: draftMax.trim() || null,
    });
    setFilterDrawerOpen(false);
  };

  const clearAllFilters = () => {
    setDraftQ('');
    setDraftMin('');
    setDraftMax('');
    setSearchParams({});
  };

  const hasFilters = Boolean(q || categoryId || minPriceRaw || maxPriceRaw);

  const filterForm = (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <h3 className="font-display text-xs font-bold tracking-widest text-ink-muted uppercase">
          Categories
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              updateParams({ categoryId: null });
              setFilterDrawerOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors ${
              !categoryId
                ? 'bg-navy-900 text-white'
                : 'text-ink-secondary hover:bg-surface-muted hover:text-navy-900'
            }`}
          >
            All Categories
          </button>
          {categories?.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  updateParams({ categoryId: String(cat.id) });
                  setFilterDrawerOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-navy-900'
                }`}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleApplyPrice} className="space-y-3 border-t border-border pt-5">
        <h3 className="font-display text-xs font-bold tracking-widest text-ink-muted uppercase">
          Price Range (&#8377;)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            type="number"
            min={0}
            step="1"
            placeholder="Min"
            value={draftMin}
            onChange={(e) => setDraftMin(e.target.value)}
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min={0}
            step="1"
            placeholder="Max"
            value={draftMax}
            onChange={(e) => setDraftMax(e.target.value)}
            aria-label="Maximum price"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          Apply Price Filter
        </Button>
      </form>

      {hasFilters && (
        <div className="border-t border-border pt-4">
          <Button variant="ghost" size="sm" className="w-full" onClick={clearAllFilters}>
            <X className="h-3.5 w-3.5" />
            Reset All Filters
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <PageTransition>
      <div className="container-page py-10 sm:py-12">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-5 border-b border-border pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-accent-600 uppercase">
              Live Catalog
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              {categoryId && categoryMap.get(categoryId)
                ? categoryMap.get(categoryId)
                : 'Explore Products'}
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted tabular-nums">
              {isFetching && !data
                ? 'Loading active inventory...'
                : `${(data?.total ?? 0).toLocaleString('en-IN')} active product${
                    (data?.total ?? 0) === 1 ? '' : 's'
                  } from approved sellers`}
            </p>
          </div>

          <form onSubmit={handleApplySearch} className="flex w-full gap-2 md:max-w-sm">
            <Input
              value={draftQ}
              onChange={(e) => setDraftQ(e.target.value)}
              placeholder="Search by product name..."
              leftIcon={<Search className="h-4 w-4" />}
              aria-label="Search products"
            />
            <Button type="submit" className="h-11 shrink-0">
              Search
            </Button>
          </form>
        </div>

        {/* Active Filter Chips + Sort Row */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setFilterDrawerOpen(true)}
              leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
            >
              Filters
            </Button>

            {q && (
              <Badge tone="navy" className="gap-1.5 pr-1.5">
                Search: &ldquo;{q}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    setDraftQ('');
                    updateParams({ q: null });
                  }}
                  aria-label="Remove search filter"
                  className="cursor-pointer rounded-full p-0.5 hover:bg-white/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {categoryId && categoryMap.get(categoryId) && (
              <Badge tone="accent" className="gap-1.5 pr-1.5">
                {categoryMap.get(categoryId)}
                <button
                  type="button"
                  onClick={() => updateParams({ categoryId: null })}
                  aria-label="Remove category filter"
                  className="cursor-pointer rounded-full p-0.5 hover:bg-accent-200/40"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(minPriceRaw || maxPriceRaw) && (
              <Badge tone="info" className="gap-1.5 pr-1.5">
                Price: &#8377;{minPriceRaw || '0'} – {maxPriceRaw ? `₹${maxPriceRaw}` : 'Any'}
                <button
                  type="button"
                  onClick={() => {
                    setDraftMin('');
                    setDraftMax('');
                    updateParams({ minPrice: null, maxPrice: null });
                  }}
                  aria-label="Remove price filter"
                  className="cursor-pointer rounded-full p-0.5 hover:bg-info-200/60"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>

          <div className="w-48">
            <Select
              aria-label="Sort products"
              value={sortKey}
              onChange={(e) => {
                const preset = SORT_PRESETS[e.target.value as SortOptionKey];
                updateParams({ sortBy: preset.sortBy, direction: preset.direction });
              }}
              options={Object.entries(SORT_PRESETS).map(([key, cfg]) => ({
                value: key,
                label: cfg.label,
              }))}
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-5 shadow-xs">
              {filterForm}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : isError ? (
              <ErrorState
                title="Unable to load products"
                error={error}
                onRetry={() => refetch()}
              />
            ) : data && data.items.length > 0 ? (
              <motion.div
                animate={{ opacity: isFetching ? 0.65 : 1 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <StaggerGroup
                  immediate
                  className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {data.items.map((product) => (
                    <StaggerItem key={product.id}>
                      <ProductCard
                        product={product}
                        categoryName={categoryMap.get(product.categoryId)}
                      />
                    </StaggerItem>
                  ))}
                </StaggerGroup>

                <Pagination
                  page={data.page}
                  size={data.size}
                  total={data.total}
                  onPageChange={(nextPage) => {
                    updateParams({ page: String(nextPage) }, false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </motion.div>
            ) : (
              <EmptyState
                icon={PackageSearch}
                title="No matching products found"
                description={
                  hasFilters
                    ? 'Try widening your price range, clearing the search query, or switching categories.'
                    : 'No active products are listed yet. Approved sellers can publish items from Seller Studio.'
                }
                action={
                  hasFilters ? (
                    <Button variant="outline" size="sm" onClick={clearAllFilters}>
                      Clear Filters
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        title="Filter Products"
        description="Refine results by category or INR price range."
        side="left"
        size="sm"
      >
        {filterForm}
      </Drawer>
    </PageTransition>
  );
}
