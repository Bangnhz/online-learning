# Dữ liệu LearnHub

## Chạy tại máy

Từ thư mục `online-learning-platform`, chạy `npm ci` rồi `npm run dev`. Trong PowerShell có thể dùng `npm.cmd` thay cho `npm`. Lệnh `npm run db` chỉ mở API dữ liệu. Cần Node.js 22.13 trở lên.

Mặc định API sử dụng **PGlite**, bản PostgreSQL nhúng trong Node.js. Dữ liệu lưu tại `database/.local/pgdata/` và được giữ lại sau khi tắt ứng dụng. Chỉ chạy **một** tiến trình với thư mục này. Dừng tiến trình bằng Ctrl+C trước khi sao lưu cả thư mục hoặc mở dữ liệu bằng chương trình khác.

Ứng dụng web gọi `/api` qua proxy Vite. API chỉ lắng nghe tại `127.0.0.1:4318`. Khi thay đổi `API_PORT` trong `.env`, hãy khởi động lại cả Vite và API.

Kiểm tra nhanh trong PowerShell khi API đã chạy.

```powershell
Invoke-RestMethod http://127.0.0.1:4318/api/health
(Invoke-RestMethod http://127.0.0.1:4318/api/courses).title
```

Trong trình duyệt, thêm một khóa học vào giỏ, tải lại trang rồi xem `/api/cart`. Có thể kiểm tra thêm bằng `npm test`. Bộ kiểm thử chạy trên các thư mục tạm riêng, bỏ qua `DATABASE_URL` và dọn dữ liệu thử sau khi hoàn tất.

## Dùng PostgreSQL độc lập

Theo mặc định, PGlite chạy trong tiến trình Node.js. Nếu cần thử JDBC với một service, dùng [chế độ cục bộ](../README.md#thử-kết-nối-jdbc). Để kết nối nhiều ứng dụng, dùng PostgreSQL 15 trở lên và một database phát triển riêng đã tạo sẵn. Tài khoản kết nối cần quyền tạo schema và bảng trong database đó.

Thêm cấu hình vào `.env` ở thư mục gốc của dự án. Thay thông tin ví dụ bằng thông tin kết nối của bạn. Tránh tiền tố `VITE_` cho thông tin máy chủ hay mật khẩu.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/learnhub_dev
API_PORT=4318
```

Khi khởi động lại, `/api/health` trả về `database: "postgresql"` nếu kết nối thành công. Nếu máy chủ không truy cập được, API dừng và báo lỗi. Bỏ trống `DATABASE_URL` để quay lại PGlite. Hai nơi lưu dữ liệu độc lập, chuyển cấu hình không tự sao chép dữ liệu. Với Spring Boot, đặt `DB_JDBC_URL=jdbc:postgresql://127.0.0.1:5432/learnhub_dev`, `DB_USER` và `DB_PASSWORD` trong `.env`, sau đó chạy `npm.cmd run service -- course` từ thư mục gốc.

## Các đường dẫn đã kết nối

Bảng dưới đây mô tả API Node.js ở cổng 4318 của frontend. Các [API CRUD Spring Boot](../backend/API.md) dùng cùng lược đồ nhưng có định dạng riêng và chạy ở cổng tương ứng của từng service hoặc Gateway.

| Phương thức | Đường dẫn | Dữ liệu |
|---|---|---|
| GET | `/api/health` | Kiểm tra truy vấn PostgreSQL, trả về `status` và `database` |
| GET | `/api/courses` | Mảng khóa học đã xuất bản, cấu trúc như `data/courses.json` |
| GET | `/api/cart`, `/api/wishlist` | Mảng ID khóa học theo thứ tự thêm |
| PUT | `/api/cart/react`, `/api/wishlist/react` | Thêm một lần, trả về 204. Mã không hợp lệ hoặc khóa học bị ẩn trả về 404 |
| DELETE | `/api/cart/react`, `/api/wishlist/react` | Xóa nếu có, trả về 204 |

Thay `react` bằng mã khóa học tương ứng. PUT và DELETE không cần gửi nội dung. Để sử dụng API riêng cho một nhóm dữ liệu, đổi biến `VITE_COURSES_URL`, `VITE_CART_URL` hoặc `VITE_WISHLIST_URL` của frontend.

**Giới hạn của bản học tập** — Mọi trình duyệt dùng chung một học viên mẫu, ID `00000000-0000-4000-8000-000000000001`. Vai trò xem thử không được dùng để phân quyền. API không xử lý đăng nhập, ghi danh, thanh toán, điểm số, đặt lịch, Kafka hoặc các quy tắc nghiệp vụ. Chỉ sử dụng trong môi trường phát triển cục bộ, không đưa API mẫu lên máy chủ công khai.

## Lược đồ dữ liệu

Bộ migration tạo 33 bảng nghiệp vụ trong 13 schema PostgreSQL. Để thuận tiện khi học, các schema hiện ở cùng một database và có khóa ngoại liên schema. Khi tách thành các database độc lập cho microservice, mỗi service quản lý migration của mình và giữ ID tham chiếu ngoài service. Các khóa ngoại liên database cần được thay thế bằng cơ chế kiểm tra do bạn triển khai.

| Schema | Bảng | Phạm vi |
|---|---|---|
| `lh_auth` | accounts, account_roles | Tài khoản và vai trò |
| `lh_users` | profiles, instructors | Hồ sơ và xét duyệt giảng viên |
| `lh_catalog` | categories, topics, courses, course_stats, sections, lessons, materials, reviews | Danh mục, thông tin khóa học, nội dung, đánh giá |
| `lh_cart` | items, wishlist | Giỏ hàng và danh sách yêu thích |
| `lh_orders` | coupons, orders, order_items | Mã giảm giá, đơn và giá tại thời điểm mua |
| `lh_payments` | payments, refunds | Các lần thanh toán và hoàn tiền |
| `lh_enrollment` | enrollments | Quyền học của từng học viên |
| `lh_learning` | lesson_progress, notes | Tiến độ và ghi chú |
| `lh_live` | classes, sessions, registrations | Lớp, lịch các buổi và học viên đăng ký |
| `lh_assessment` | assessments, questions, choices, submissions, answers | Bài tập, trắc nghiệm và lượt nộp |
| `lh_certificates` | certificates | Chứng chỉ theo lượt ghi danh |
| `lh_notifications` | notifications | Thông báo từng tài khoản |
| `lh_analytics` | course_daily | Số liệu tổng hợp theo khóa học và ngày |

### Các quan hệ chính

```mermaid
erDiagram
  accounts ||--o| profiles : id
  profiles ||--o| instructors : id
  instructors ||--o{ courses : instructor_id
  categories ||--o{ topics : category_id
  topics ||--o{ courses : topic_id
  courses ||--o{ sections : course_id
  sections ||--o{ lessons : section_id
  profiles ||--o{ orders : student_id
  orders ||--o{ order_items : order_id
  courses ||--o{ order_items : course_id
  orders ||--o{ payments : order_id
  payments ||--o{ refunds : payment_id
  profiles ||--o{ enrollments : student_id
  courses ||--o{ enrollments : course_id
  enrollments ||--o{ lesson_progress : enrollment_id
  lessons ||--o{ lesson_progress : lesson_id
  enrollments ||--o| certificates : enrollment_id
  courses ||--o{ assessments : course_id
  assessments ||--o{ submissions : assessment_id
  classes ||--o{ sessions : class_id
  classes ||--o{ registrations : class_id
  profiles ||--o{ registrations : student_id
```

Giá và số tiền dùng đồng Việt Nam nguyên. Mốc thời gian dùng `timestamptz`. Mỗi cặp học viên và khóa học có tối đa một mục giỏ hàng, một mục yêu thích và một bản ghi quyền học. Mỗi đơn hàng có thể có nhiều lần thử thanh toán và tối đa một giao dịch thành công. Những điều kiện phụ thuộc nhiều bảng, chẳng hạn tổng tiền hoàn hoặc quyền truy cập bài học, thuộc trách nhiệm của service tương ứng.

## Thay đổi cấu trúc

Khi mở cơ sở dữ liệu, `store.mjs` thực thi các tệp SQL trong `migrations/` theo tên tăng dần và ghi nhận trong `lh_meta.migrations`. Lần đầu, mục `seed-v1` nạp dữ liệu từ `data/courses.json`, tạo tài khoản học viên và giảng viên mẫu không có mật khẩu. Số liệu hiển thị trong `course_stats` là dữ liệu minh họa. Các bảng nghiệp vụ khác sẵn sàng cho bạn sử dụng.

Nếu xảy ra lỗi, PostgreSQL hủy giao dịch khởi tạo. Lần sau chỉ những migration chưa chạy mới được áp dụng. Thay đổi tệp JSON không tự ghi đè dữ liệu đã có. Khi cần nâng cấp, tạo tệp mới như `004_new_fields.sql` và kiểm tra lại bằng `npm test`.
