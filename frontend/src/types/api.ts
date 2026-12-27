// Exact TypeScript mirrors of MarketHub Spring Boot DTOs & enums.
// Do NOT invent fields that the backend does not serialize.

export type Role = 'ADMIN' | 'SELLER' | 'CUSTOMER';

export type SellerStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED';

export type OrderStatus = 'PLACED' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';

export type PaymentMethod = 'CARD' | 'UPI';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

// RFC 9457 ProblemDetail returned by GlobalExceptionHandler & SecurityConfig
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  timestamp?: string;
  errors?: Record<string, string>;
}

// Health
export interface HealthResponse {
  status: 'UP' | 'DOWN';
  database: 'UP' | 'DOWN';
}

// Pagination
export interface PageView<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

// Auth & Users
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  name: string;
}

export interface UserView {
  id: number;
  name: string;
  email: string;
  role: Role;
  enabled: boolean;
}

export interface AuthResponse {
  token: string;
  user: UserView;
}

// Sellers
export interface SellerApplyRequest {
  storeName: string;
  description?: string;
}

export interface SellerView {
  id: number;
  userId: number;
  storeName: string;
  description: string | null;
  status: SellerStatus;
}

// Categories
export interface CategoryRequest {
  name: string;
  description?: string;
}

export interface CategoryView {
  id: number;
  name: string;
  description: string | null;
}

// Products & Inventory
export type ProductSortField = 'id' | 'name' | 'price' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface ProductSearchParams {
  q?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sortBy?: ProductSortField;
  direction?: SortDirection;
}

export interface ProductRequest {
  categoryId: number;
  sku: string;
  name: string;
  description?: string;
  price: number;
  initialStock: number;
}

export interface ProductUpdateRequest {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  active?: boolean;
}

export interface ProductView {
  id: number;
  sellerId: number;
  storeName: string;
  categoryId: number;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  active: boolean;
}

export interface StockView {
  productId: number;
  quantity: number;
}

export interface StockRequest {
  quantity: number;
}

// Cart
export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartLine {
  productId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  available: boolean;
}

export interface CartView {
  items: CartLine[];
  total: number;
}

// Checkout, Orders, Payments, Shipments
export interface CheckoutRequest {
  shippingAddress: string;
}

export interface PayRequest {
  orderId: number;
  method: PaymentMethod;
  success: boolean;
}

export interface DispatchRequest {
  sellerOrderId: number;
  carrier: string;
  trackingNumbers: string[];
}

export interface OrderItemView {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface SellerOrderView {
  id: number;
  orderId: number;
  sellerId: number;
  storeName: string;
  status: OrderStatus;
  subtotal: number;
  shippingAddress: string;
  items: OrderItemView[];
}

export interface OrderView {
  id: number;
  total: number;
  shippingAddress: string;
  createdAt: string;
  sellerOrders: SellerOrderView[];
}

export interface PaymentView {
  id: number;
  orderId: number;
  amount: number;
  refundedAmount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
}

export interface ShipmentView {
  id: number;
  sellerOrderId: number;
  carrier: string;
  trackingNumbers: string[];
  status: OrderStatus;
  deliveredAt: string | null;
}

// Reviews
export interface ReviewRequest {
  productId: number;
  rating: number;
  comment?: string;
}

export interface ReviewUpdateRequest {
  rating: number;
  comment?: string;
}

export interface ReviewView {
  id: number;
  productId: number;
  customerName: string;
  rating: number;
  comment: string | null;
}
