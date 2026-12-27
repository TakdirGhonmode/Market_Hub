import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, Layers, Plus, Trash2 } from 'lucide-react';
import { PageTransition } from '@/components/animations';
import { ConfirmDialog, EmptyState, ErrorState } from '@/components/common';
import { Button, Card, Input, Modal, Skeleton, Textarea } from '@/components/ui';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { useCategories } from '@/hooks/useCatalog';
import { categoryApi } from '@/services';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';
import type { CategoryView } from '@/types/api';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const { data: categories, isLoading, isError, error, refetch } = useCategories();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryView | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryView | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryView) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? categoryApi.update(editing.id, {
            name: name.trim(),
            description: description.trim() || undefined,
          })
        : categoryApi.create({
            name: name.trim(),
            description: description.trim() || undefined,
          }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories });
      setModalOpen(false);
      pushToast({ variant: 'success', title: editing ? 'Category updated' : 'Category created' });
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : 'Could not save category.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.categories });
      setDeleteTarget(null);
      pushToast({ variant: 'info', title: 'Category deleted' });
    },
    onError: (err) => {
      setDeleteTarget(null);
      pushToast({
        variant: 'error',
        title: 'Cannot delete category',
        description: err instanceof ApiError ? err.message : 'Category may contain products.',
      });
    },
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Category Management
            </h2>
            <p className="text-sm text-ink-muted">
              Organize the marketplace catalog. Categories containing products cannot be deleted.
            </p>
          </div>
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            New Category
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState title="Could not load categories" error={error} onRetry={() => refetch()} />
        ) : categories && categories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Card key={cat.id} className="flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-900">{cat.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {cat.description || 'No description.'}
                  </p>
                </div>
                <div className="flex justify-end gap-1.5 border-t border-border pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(cat)}
                    leftIcon={<Edit className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger-700 hover:bg-danger-50"
                    onClick={() => setDeleteTarget(cat)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Layers}
            title="No categories created"
            description="Create your first category so sellers can begin listing products."
            action={
              <Button size="sm" onClick={openCreate}>
                Create Category
              </Button>
            }
          />
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit "${editing.name}"` : 'Create Category'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              isLoading={saveMutation.isPending}
              onClick={() => {
                if (!name.trim()) {
                  setFormError('Category name is required.');
                  return;
                }
                setFormError(null);
                saveMutation.mutate();
              }}
            >
              {editing ? 'Save Changes' : 'Create'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g., Electronics"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            error={formError ?? undefined}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="Short summary of products in this category..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="Only categories without associated products can be deleted."
        confirmLabel="Delete"
        destructive
        isLoading={deleteMutation.isPending}
      />
    </PageTransition>
  );
}
