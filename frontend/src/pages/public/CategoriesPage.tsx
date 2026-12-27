import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { PageTransition, StaggerGroup, StaggerItem } from '@/components/animations';
import { ProductArtwork } from '@/components/common/ProductArtwork';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Card, Skeleton } from '@/components/ui';
import { useCategories } from '@/hooks/useCatalog';
import { ROUTES } from '@/constants/routes';

export function CategoriesPage() {
  const { data: categories, isLoading, isError, error, refetch } = useCategories();

  return (
    <PageTransition>
      <div className="container-page py-12 sm:py-16">
        <div className="mb-10 max-w-2xl space-y-2">
          <p className="text-xs font-bold tracking-[0.16em] text-accent-600 uppercase">
            Departments
          </p>
          <h1 className="font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Browse by Category
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Every department pulls live from the MarketHub catalog. Select a category to view its
            active products.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Could not load categories"
            error={error}
            onRetry={() => refetch()}
          />
        ) : categories && categories.length > 0 ? (
          <StaggerGroup immediate className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <StaggerItem key={cat.id}>
                <Link
                  to={`${ROUTES.PRODUCTS}?categoryId=${cat.id}`}
                  className="group block h-full"
                >
                  <Card interactive padding="none" className="flex h-full flex-col overflow-hidden">
                    <ProductArtwork
                      name={cat.name}
                      categoryLabel={cat.name}
                      seed={`cat-${cat.id}-${cat.name}`}
                      className="rounded-none"
                    />
                    <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                      <div>
                        <h2 className="font-display text-xl font-bold text-navy-900 transition-colors group-hover:text-accent-700">
                          {cat.name}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {cat.description || 'Browse active listings curated in this department.'}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-navy-900 uppercase group-hover:text-accent-600">
                        View Products
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        ) : (
          <EmptyState
            icon={Layers}
            title="No categories available"
            description="Administrators can create categories from the Admin Console to organize marketplace products."
          />
        )}
      </div>
    </PageTransition>
  );
}
