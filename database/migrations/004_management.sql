-- Cấu hình chung do quản trị viên nhập. Không tạo giá trị mặc định.
CREATE TABLE lh_meta.platform_settings (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  name text NOT NULL CHECK (trim(name) <> ''),
  title text NOT NULL,
  support_email text NOT NULL,
  description text NOT NULL
);
