import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ErrorState } from '@/components/common';
import { Button, Card, Input, Select, Skeleton, Textarea } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useCatalog';
import { productApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import { SellerStatusBanner } from './SellerStatusBanner';

export function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const productId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: categories } = useCategories();
  const { data: myProducts, isLoading: loadingList } = useQuery({
    queryKey: QUERY_KEYS.myProducts(0, 100),
    queryFn: () => productApi.mine(0, 100),
    enabled: isEdit,
  });

  const existing = isEdit ? myProducts?.items.find((p) => p.id === productId) : undefined;

  const [categoryId, setCategoryId] = useState('');
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [initialStock, setInitialStock] = useState('0');
  const [active, setActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existing) {
      setCategoryId(String(existing.categoryId));
      setSku(existing.sku);
      setName(existing.name);
      setDescription(existing.description ?? '');
      setPrice(String(existing.price));
      setActive(existing.active);
    }
  }, [existing]);

  const mutation = useMutation({
    mutationFn: () => {
      if (isEdit) {
        return productApi.update(productId, {
          categoryId: Number(categoryId),
          name: name.trim(),
          description: description.trim() || undefined,
          price: Number(price),
          active,
        });
      }
      return productApi.create({
        categoryId: Number(categoryId),
        sku: sku.trim(),
        name: name.trim(),
        description: description.trim() || undefined,
        price: Number(price),
        initialStock: Number(initialStock),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      pushToast({
        variant: 'success',
        title: isEdit ? 'Product updated' : 'Product created',
      });
      navigate(ROUTES.SELLER.PRODUCTS);
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Could not save product.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errors: Record<string, string> = {};
    if (!categoryId) errors.categoryId = 'Select a category.';
    if (!isEdit && !sku.trim()) errors.sku = 'SKU is required.';
    if (!name.trim()) errors.name = 'Product name is required.';
    if (!price || Number(price) <= 0) errors.price = 'Price must be greater than 0.';
    if (!isEdit && Number(initialStock) < 0) errors.initialStock = 'Stock cannot be negative.';
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    mutation.mutate();
  };

  if (isEdit && loadingList) {
    return <Skeleton className="h-96 rounded-2xl" />;
  }

  if (isEdit && !loadingList && !existing) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <ErrorState
          title="Product not found"
          error={new Error('Could not find this product in your store listings.')}
        />
        <div className="text-center">
          <Link to={ROUTES.SELLER.PRODUCTS}>
            <Button variant="outline">Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <SellerStatusBanner />

        <div className="space-y-1">
          <Link
            to={ROUTES.SELLER.PRODUCTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            {isEdit ? 'Edit Product' : 'Create New Product'}
          </h2>
          <p className="text-xs text-ink-muted">
            {isEdit
              ? 'SKU and stock quantity are managed separately (stock lives under Inventory).'
              : 'Stock can be adjusted anytime later via the Inventory screen.'}
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Category"
              placeholder="Select category..."
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              error={fieldErrors.categoryId}
              options={(categories ?? []).map((c) => ({ value: c.id, label: c.name }))}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="SKU"
                placeholder="e.g., KB-001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                disabled={isEdit}
                maxLength={60}
                error={fieldErrors.sku}
              />
              <Input
                label="Price (INR ₹)"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="2499.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                error={fieldErrors.price}
              />
            </div>

            <Input
              label="Product Name"
              placeholder="e.g., Mechanical Keyboard Pro"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={150}
              error={fieldErrors.name}
            />

            <Textarea
              label="Description"
              rows={4}
              maxLength={2000}
              placeholder="Describe specifications, materials, and highlights..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {!isEdit ? (
              <Input
                label="Initial Stock"
                type="number"
                min="0"
                value={initialStock}
                onChange={(e) => setInitialStock(e.target.value)}
                error={fieldErrors.initialStock}
              />
            ) : (
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-4 py-3 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-navy-900"
                />
                Product is active and visible in the marketplace
              </label>
            )}

            {formError && (
              <p className="rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-2.5 text-xs font-medium text-danger-700">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Link to={ROUTES.SELLER.PRODUCTS}>
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" isLoading={mutation.isPending}>
                {isEdit ? 'Save Changes' : 'Publish Product'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </PageTransition>
  );
}
