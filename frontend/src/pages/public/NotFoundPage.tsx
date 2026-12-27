import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { Button } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <PageTransition>
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-900">
          <Compass className="h-8 w-8" />
        </span>
        <p className="font-mono text-xs font-bold tracking-widest text-accent-600 uppercase">
          404 &middot; Page Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
          We couldn&rsquo;t find that page
        </h1>
        <p className="mt-2 max-w-md text-sm text-ink-muted">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to={ROUTES.HOME}>
            <Button leftIcon={<ArrowLeft className="h-4 w-4" />}>Return Home</Button>
          </Link>
          <Link to={ROUTES.PRODUCTS}>
            <Button variant="outline">Browse Catalog</Button>
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
