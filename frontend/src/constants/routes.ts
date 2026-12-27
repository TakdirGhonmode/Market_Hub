export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  CATEGORIES: '/categories',
  CATEGORY_DETAIL: '/categories/:id',
  LOGIN: '/login',
  REGISTER: '/register',

  CUSTOMER: {
    ROOT: '/customer',
    DASHBOARD: '/customer/dashboard',
    CART: '/customer/cart',
    CHECKOUT: '/customer/checkout',
    ORDERS: '/customer/orders',
    ORDER_DETAIL: '/customer/orders/:id',
    PROFILE: '/customer/profile',
    REVIEWS: '/customer/reviews',
  },

  SELLER: {
    ROOT: '/seller',
    DASHBOARD: '/seller/dashboard',
    PROFILE: '/seller/profile',
    PRODUCTS: '/seller/products',
    PRODUCT_NEW: '/seller/products/new',
    PRODUCT_EDIT: '/seller/products/:id/edit',
    INVENTORY: '/seller/inventory',
    ORDERS: '/seller/orders',
  },

  ADMIN: {
    ROOT: '/admin',
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    SELLERS: '/admin/sellers',
    CATEGORIES: '/admin/categories',
    PRODUCTS: '/admin/products',
    ORDERS: '/admin/orders',
  },
} as const;

export function productDetailPath(id: number | string) {
  return `/products/${id}`;
}

export function categoryDetailPath(id: number | string) {
  return `/categories/${id}`;
}

export function orderDetailPath(id: number | string) {
  return `/customer/orders/${id}`;
}

export function sellerProductEditPath(id: number | string) {
  return `/seller/products/${id}/edit`;
}
