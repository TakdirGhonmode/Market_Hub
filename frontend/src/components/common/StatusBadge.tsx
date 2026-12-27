import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { OrderStatus, PaymentStatus, Role, SellerStatus } from '@/types/api';

const ORDER_STATUS_MAP: Record<OrderStatus, { label: string; tone: BadgeTone }> = {
  PLACED: { label: 'Placed', tone: 'info' },
  DISPATCHED: { label: 'Dispatched', tone: 'warning' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
};

const PAYMENT_STATUS_MAP: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  PAID: { label: 'Paid', tone: 'success' },
  FAILED: { label: 'Failed', tone: 'danger' },
  REFUNDED: { label: 'Refunded', tone: 'neutral' },
};

const SELLER_STATUS_MAP: Record<SellerStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending Approval', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'success' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
};

const ROLE_MAP: Record<Role, { label: string; tone: BadgeTone }> = {
  ADMIN: { label: 'Admin', tone: 'navy' },
  SELLER: { label: 'Seller', tone: 'accent' },
  CUSTOMER: { label: 'Customer', tone: 'neutral' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = ORDER_STATUS_MAP[status];
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = PAYMENT_STATUS_MAP[status];
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}

export function SellerStatusBadge({ status }: { status: SellerStatus }) {
  const cfg = SELLER_STATUS_MAP[status];
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const cfg = ROLE_MAP[role];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
