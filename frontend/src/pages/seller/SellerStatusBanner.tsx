import { AlertTriangle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export function SellerStatusBanner() {
  const sellerProfile = useAuthStore((s) => s.sellerProfile);
  if (!sellerProfile || sellerProfile.status === 'APPROVED') return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-danger-200 bg-danger-50 p-4 text-xs text-danger-700"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        Your seller store (<strong>{sellerProfile.storeName}</strong>) is currently{' '}
        <strong>{sellerProfile.status}</strong>. The backend blocks product, inventory, dispatch,
        delivery, and cancellation operations until an administrator sets your status to APPROVED.
      </p>
    </div>
  );
}
