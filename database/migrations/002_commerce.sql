CREATE SCHEMA lh_orders;
CREATE SCHEMA lh_payments;
CREATE SCHEMA lh_enrollment;

-- Các cột tiền lưu số đồng Việt Nam nguyên. Giữ nguyên giá tại thời điểm đặt hàng.
CREATE TABLE lh_orders.coupons (
  code text PRIMARY KEY CHECK (code = upper(trim(code)) AND code <> ''),
  percent_off smallint NOT NULL CHECK (percent_off BETWEEN 1 AND 100),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK (ends_at > starts_at),
  enabled boolean NOT NULL DEFAULT true
);

CREATE TABLE lh_orders.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES lh_users.profiles,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','cancelled','refunded')),
  coupon_code text REFERENCES lh_orders.coupons,
  subtotal bigint NOT NULL CHECK (subtotal >= 0),
  discount bigint NOT NULL DEFAULT 0 CHECK (discount BETWEEN 0 AND subtotal),
  total bigint GENERATED ALWAYS AS (subtotal - discount) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX student_order_history ON lh_orders.orders (student_id, created_at DESC);

CREATE TABLE lh_orders.order_items (
  order_id uuid REFERENCES lh_orders.orders,
  course_id text REFERENCES lh_catalog.courses,
  course_title text NOT NULL,
  unit_price integer NOT NULL CHECK (unit_price >= 0),
  PRIMARY KEY (order_id, course_id)
);

-- Một đơn hàng có thể có nhiều lần thử thanh toán.
CREATE TABLE lh_payments.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES lh_orders.orders,
  provider text NOT NULL,
  provider_ref text,
  amount bigint NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','succeeded','failed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  CHECK ((status = 'succeeded') = (paid_at IS NOT NULL)),
  UNIQUE (provider, provider_ref)
);
CREATE INDEX order_payments ON lh_payments.payments (order_id);
CREATE UNIQUE INDEX one_payment_per_order ON lh_payments.payments (order_id) WHERE status = 'succeeded';

CREATE TABLE lh_payments.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES lh_payments.payments,
  amount bigint NOT NULL CHECK (amount > 0),
  provider_ref text,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','succeeded','failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (payment_id, provider_ref)
);

CREATE TABLE lh_enrollment.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES lh_users.profiles,
  course_id text NOT NULL REFERENCES lh_catalog.courses,
  order_id uuid,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','completed','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz CHECK (completed_at >= created_at),
  UNIQUE (student_id, course_id),
  FOREIGN KEY (order_id, course_id) REFERENCES lh_orders.order_items
);
CREATE INDEX enrolled_students ON lh_enrollment.enrollments (course_id, status);
