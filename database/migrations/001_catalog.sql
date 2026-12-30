-- Một cơ sở dữ liệu phát triển với schema riêng cho từng nhóm dữ liệu.
CREATE SCHEMA lh_auth;
CREATE SCHEMA lh_users;
CREATE SCHEMA lh_catalog;
CREATE SCHEMA lh_cart;

CREATE TABLE lh_auth.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (email = lower(trim(email)) AND email <> ''),
  -- Tài khoản mẫu không có mật khẩu đăng nhập.
  password_hash text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','pending')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE lh_auth.account_roles (
  account_id uuid REFERENCES lh_auth.accounts ON DELETE CASCADE,
  role text CHECK (role IN ('student','instructor','admin')),
  PRIMARY KEY (account_id, role)
);

CREATE TABLE lh_users.profiles (
  id uuid PRIMARY KEY REFERENCES lh_auth.accounts,
  full_name text NOT NULL CHECK (trim(full_name) <> ''),
  avatar_url text,
  headline text,
  bio text
);

CREATE TABLE lh_users.instructors (
  id uuid PRIMARY KEY REFERENCES lh_users.profiles,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  qualifications text
);

CREATE TABLE lh_catalog.categories (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE CHECK (trim(name) <> '')
);

CREATE TABLE lh_catalog.topics (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id integer NOT NULL REFERENCES lh_catalog.categories,
  name text NOT NULL CHECK (trim(name) <> ''),
  UNIQUE (category_id, name)
);

CREATE TABLE lh_catalog.courses (
  id text PRIMARY KEY CHECK (id ~ '^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$'),
  display_order integer GENERATED ALWAYS AS IDENTITY UNIQUE,
  instructor_id uuid NOT NULL REFERENCES lh_users.instructors,
  topic_id integer NOT NULL REFERENCES lh_catalog.topics,
  title text NOT NULL CHECK (trim(title) <> ''),
  description text NOT NULL DEFAULT '',
  cover_url text NOT NULL,
  level text NOT NULL,
  list_price integer NOT NULL CHECK (list_price >= 0),
  price integer NOT NULL CHECK (price BETWEEN 0 AND list_price),
  badge text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','published','hidden','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX course_instructor ON lh_catalog.courses (instructor_id);
CREATE INDEX course_topic ON lh_catalog.courses (topic_id, status);

-- Số liệu hiển thị nhập từ catalog mẫu. Không tạo hàng nghìn lượt ghi danh giả.
CREATE TABLE lh_catalog.course_stats (
  course_id text PRIMARY KEY REFERENCES lh_catalog.courses ON DELETE CASCADE,
  rating numeric(3,2) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  reviews integer NOT NULL DEFAULT 0 CHECK (reviews >= 0),
  students integer NOT NULL DEFAULT 0 CHECK (students >= 0),
  hours numeric(6,2) NOT NULL DEFAULT 0 CHECK (hours >= 0),
  lessons integer NOT NULL DEFAULT 0 CHECK (lessons >= 0)
);

CREATE TABLE lh_catalog.sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id text NOT NULL REFERENCES lh_catalog.courses ON DELETE CASCADE,
  title text NOT NULL,
  position integer NOT NULL CHECK (position > 0),
  UNIQUE (course_id, position)
);

CREATE TABLE lh_catalog.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES lh_catalog.sections ON DELETE CASCADE,
  title text NOT NULL,
  position integer NOT NULL CHECK (position > 0),
  video_url text,
  content text,
  duration_seconds integer CHECK (duration_seconds >= 0),
  is_preview boolean NOT NULL DEFAULT false,
  UNIQUE (section_id, position)
);

CREATE TABLE lh_catalog.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lh_catalog.lessons ON DELETE CASCADE,
  title text NOT NULL,
  file_url text NOT NULL
);
CREATE INDEX lesson_materials ON lh_catalog.materials (lesson_id);

CREATE TABLE lh_catalog.reviews (
  course_id text REFERENCES lh_catalog.courses,
  student_id uuid REFERENCES lh_users.profiles,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text,
  instructor_reply text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (course_id, student_id)
);

-- Một tài khoản chỉ mua tối đa một quyền truy cập cho mỗi khoá học.
CREATE TABLE lh_cart.items (
  student_id uuid REFERENCES lh_users.profiles,
  course_id text REFERENCES lh_catalog.courses,
  position bigint GENERATED ALWAYS AS IDENTITY,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, course_id)
);

CREATE TABLE lh_cart.wishlist (
  student_id uuid REFERENCES lh_users.profiles,
  course_id text REFERENCES lh_catalog.courses,
  position bigint GENERATED ALWAYS AS IDENTITY,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, course_id)
);
