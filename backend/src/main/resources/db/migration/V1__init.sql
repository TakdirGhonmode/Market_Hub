CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL,
  enabled BIT(1) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE seller_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  user_id BIGINT NOT NULL UNIQUE,
  store_name VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(1000),
  status VARCHAR(20) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(500)
) ENGINE=InnoDB;

CREATE TABLE products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  seller_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  sku VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(2000),
  price DECIMAL(12,2) NOT NULL,
  active BIT(1) NOT NULL,
  CHECK (price > 0),
  INDEX idx_products_name (name),
  FOREIGN KEY (seller_id) REFERENCES seller_profiles(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

CREATE TABLE inventory (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  product_id BIGINT NOT NULL UNIQUE,
  quantity INT NOT NULL,
  CHECK (quantity >= 0),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE carts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  user_id BIGINT NOT NULL UNIQUE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE cart_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  cart_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  CHECK (quantity > 0),
  UNIQUE (cart_id, product_id),
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE customer_orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  customer_id BIGINT NOT NULL,
  shipping_address VARCHAR(500) NOT NULL,
  total DECIMAL(14,2) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE seller_orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  customer_order_id BIGINT NOT NULL,
  seller_id BIGINT NOT NULL,
  subtotal DECIMAL(14,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  UNIQUE (customer_order_id, seller_id),
  FOREIGN KEY (customer_order_id) REFERENCES customer_orders(id),
  FOREIGN KEY (seller_id) REFERENCES seller_profiles(id)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  seller_order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  quantity INT NOT NULL,
  line_total DECIMAL(14,2) NOT NULL,
  CHECK (quantity > 0),
  FOREIGN KEY (seller_order_id) REFERENCES seller_orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  customer_order_id BIGINT NOT NULL UNIQUE,
  amount DECIMAL(14,2) NOT NULL,
  refunded_amount DECIMAL(14,2) NOT NULL,
  method VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  reference VARCHAR(60) NOT NULL UNIQUE,
  FOREIGN KEY (customer_order_id) REFERENCES customer_orders(id)
) ENGINE=InnoDB;

CREATE TABLE shipments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  seller_order_id BIGINT NOT NULL UNIQUE,
  carrier VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL,
  delivered_at DATETIME(6),
  FOREIGN KEY (seller_order_id) REFERENCES seller_orders(id)
) ENGINE=InnoDB;

CREATE TABLE shipment_packages (
  shipment_id BIGINT NOT NULL,
  tracking_number VARCHAR(80) NOT NULL UNIQUE,
  FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  product_id BIGINT NOT NULL,
  customer_id BIGINT NOT NULL,
  rating INT NOT NULL,
  comment VARCHAR(1000),
  CHECK (rating BETWEEN 1 AND 5),
  UNIQUE (customer_id, product_id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (customer_id) REFERENCES users(id)
) ENGINE=InnoDB;
