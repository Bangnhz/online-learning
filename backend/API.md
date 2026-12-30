# API Spring Boot của LearnHub

## Chạy và thử CRUD

Từ thư mục `online-learning-platform`, sau khi chạy `npm.cmd ci` và [đóng gói backend](README.md#chạy-nhanh-trên-windows), mở hai cửa sổ PowerShell.

1. Chạy `npm.cmd run db -- --jdbc` để khởi tạo database mẫu. Muốn mở cả giao diện thì dùng `npm.cmd run dev:jdbc` thay cho lệnh này. Nếu đang chạy `npm.cmd run dev`, hãy dừng tiến trình đó trước để tránh mở cùng thư mục dữ liệu hai lần.
2. Chạy `npm.cmd run service -- course --local`. Mở [danh sách khóa học](http://127.0.0.1:8083/api/courses) và thử [course-crud.http](course-crud.http) trong IntelliJ HTTP Client. File này tạo, sửa, đọc và xóa một khóa học nháp có mã riêng.

Ví dụ thử nhanh trên PowerShell khi service đang chạy

```powershell
$url = 'http://127.0.0.1:8083/api/courses/categories'
$json = @{ name = "Demo-$([guid]::NewGuid())" } | ConvertTo-Json
$created = Invoke-RestMethod -Method Post -Uri $url -ContentType 'application/json' -Body $json
$item = "$url/$($created.id)"
$json = @{ name = "$($created.name)-updated" } | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri $item -ContentType 'application/json' -Body $json
Invoke-RestMethod -Uri $item
Invoke-RestMethod -Method Delete -Uri $item
```

Đổi `course` thành `user`, `live-class`, `order` hoặc [tên service tương ứng](README.md#bản-đồ-định-tuyến) để thử phần khác. PGlite chỉ nhận một service JDBC cùng lúc. Dừng service cũ bằng Ctrl+C trước khi đổi. Dùng [PostgreSQL độc lập](../database/README.md#dùng-postgresql-độc-lập) nếu chạy nhiều service. Khi Gateway đang chạy, có thể dùng cổng 8080 cho các đường dẫn dưới đây.

**Chỉ dùng cục bộ.** Các API này chưa có xác thực và phân quyền. ID do client cung cấp dùng để chọn dữ liệu, chưa xác minh danh tính hay quyền sở hữu. Mặc định chỉ profile `postgres` nạp các controller bên dưới. `--local` tự bật profile này.

## Quy ước

- Mỗi dòng trong bảng CRUD hỗ trợ `GET` danh sách, `POST` tạo mới, `GET /{id}`, `PUT /{id}` và `DELETE /{id}`. Với mã giảm giá, dùng `/{code}`. Kết quả lần lượt là 200, 201, 200, 200 và 204.
- `GET` danh sách nhận `page` từ 0, `size` từ 1 đến 100, mặc định 20. Kết quả gồm `items`, `page`, `size`, `total`, `totalPages`. Các bộ lọc kết hợp bằng AND. `q` tìm chuỗi con trong tên, tiêu đề, email hoặc mã theo tài nguyên.
- Gửi JSON các trường trong bảng cho cả POST và PUT. Dấu `?` đánh dấu trường tùy chọn. Khi PUT, giá trị tùy chọn bỏ qua sẽ về trống hoặc mặc định, riêng `status` và `enabled` giữ giá trị cũ. Nếu DTO yêu cầu `id` hoặc `code`, phải gửi đúng mã trên URL. Không gửi ngược các trường do server sinh.
- Dùng UUID cho mã tài khoản, hồ sơ, giảng viên, học viên, lớp, buổi học, chương, bài học và các bản ghi tự sinh khác. Danh mục và chủ đề dùng số nguyên. Khóa học dùng mã chuỗi như `react`. Mốc thời gian dùng ISO 8601, ví dụ `2027-02-01T01:00:00Z`. Ngày báo cáo dùng `2027-02-01`. Dùng tên enum viết hoa trong bộ lọc.
- Dữ liệu sai trả 400, mã không tồn tại trả 404, phương thức không được hỗ trợ trả 405, trùng khóa hoặc vướng khóa ngoại trả 409. Xem `detail` và `errors` nếu có. Mỗi lệnh ghi chạy trong một giao dịch cục bộ.

## 17 tài nguyên CRUD

Nhấn vào tên tài nguyên để xem lớp request và ràng buộc dữ liệu.

| Tài nguyên | Đường dẫn | Trường JSON | Lọc danh sách |
|---|---|---|---|
| [Tài khoản](services/auth-service/src/main/java/vn/learnhub/auth/api/AccountRequest.java) | `/api/auth/accounts` | `email`, `status?` | `q`, `status` |
| [Hồ sơ](services/user-service/src/main/java/vn/learnhub/user/api/ProfileRequest.java) | `/api/users` | `id`, `fullName`, `avatarUrl?`, `headline?`, `bio?` | `q` |
| [Giảng viên](services/user-service/src/main/java/vn/learnhub/user/api/InstructorRequest.java) | `/api/users/instructors` | `id`, `qualifications?`, `status?` | `status` |
| [Danh mục](services/course-service/src/main/java/vn/learnhub/course/api/CategoryRequest.java) | `/api/courses/categories` | `name` | `q` |
| [Chủ đề](services/course-service/src/main/java/vn/learnhub/course/api/TopicRequest.java) | `/api/courses/topics` | `categoryId`, `name` | `categoryId`, `q` |
| [Khóa học](services/course-service/src/main/java/vn/learnhub/course/api/CourseRequest.java) | `/api/courses` | `id`, `instructorId`, `topicId`, `title`, `description?`, `coverUrl`, `level`, `listPrice`, `price`, `badge?`, `status?` | `q`, `topicId`, `instructorId`, `status` |
| [Chương](services/course-service/src/main/java/vn/learnhub/course/api/SectionRequest.java) | `/api/courses/sections` | `courseId`, `title`, `position` | `courseId` |
| [Bài học](services/course-service/src/main/java/vn/learnhub/course/api/LessonRequest.java) | `/api/courses/lessons` | `sectionId`, `title`, `position`, `videoUrl?`, `content?`, `durationSeconds?`, `preview?` | `sectionId` |
| [Tài liệu](services/course-service/src/main/java/vn/learnhub/course/api/MaterialRequest.java) | `/api/courses/materials` | `lessonId`, `title`, `fileUrl` | `lessonId` |
| [Mã giảm giá](services/order-service/src/main/java/vn/learnhub/order/api/CouponRequest.java) | `/api/orders/coupons` | `code`, `percentOff`, `startsAt`, `endsAt`, `enabled?` | `q`, `enabled` |
| [Ghi chú](services/learning-service/src/main/java/vn/learnhub/learning/api/NoteRequest.java) | `/api/learning/notes` | `enrollmentId`, `lessonId`, `playbackSeconds`, `body` | `enrollmentId`, `lessonId` |
| [Lớp](services/live-class-service/src/main/java/vn/learnhub/liveclass/api/LiveClassRequest.java) | `/api/live-classes` | `instructorId`, `courseId?`, `title`, `capacity`, `status?` | `courseId`, `instructorId`, `status`, `q` |
| [Buổi học](services/live-class-service/src/main/java/vn/learnhub/liveclass/api/LiveSessionRequest.java) | `/api/live-classes/sessions` | `classId`, `startsAt`, `endsAt`, `meetingUrl?`, `status?` | `classId`, `status` |
| [Đề bài](services/assessment-service/src/main/java/vn/learnhub/assessment/api/AssessmentRequest.java) | `/api/assessments` | `courseId`, `kind`, `title`, `instructions?`, `durationMinutes?`, `deadline?` | `courseId`, `kind`, `q` |
| [Câu hỏi](services/assessment-service/src/main/java/vn/learnhub/assessment/api/QuestionRequest.java) | `/api/assessments/questions` | `assessmentId`, `position`, `prompt` | `assessmentId` |
| [Lựa chọn](services/assessment-service/src/main/java/vn/learnhub/assessment/api/ChoiceRequest.java) | `/api/assessments/choices` | `questionId`, `label`, `correct` | `questionId` |
| [Thông báo](services/notification-service/src/main/java/vn/learnhub/notification/api/NotificationRequest.java) | `/api/notifications` | `recipientId`, `title`, `body`, `actionUrl?` | `recipientId` |

- Tạo tài khoản sẽ sinh UUID. Dùng UUID đó để tạo hồ sơ, sau đó dùng mã hồ sơ để tạo giảng viên. Ba thao tác này tách riêng. API tài khoản không xử lý mật khẩu và không trả `passwordHash`.
- Khóa học mặc định là `DRAFT`. Dùng `PUBLISHED` để hiện trên catalog của web sau khi tải lại nếu cả hai cùng dùng một database. Giá tính bằng đồng Việt Nam và phải thỏa `0 <= price <= listPrice`. Xóa khóa học có thể xóa cả chương, bài học và tài liệu theo [khóa ngoại](../database/migrations/001_catalog.sql). Bản ghi có liên kết bắt buộc như đơn hàng sẽ chặn xóa.
- Mã giảm giá dùng A–Z, 0–9, gạch ngang và gạch dưới. Phần trăm giảm từ 1 đến 100. Cả mã giảm giá và lịch học yêu cầu `endsAt > startsAt`.
- Đề có `kind` là `ASSIGNMENT` hoặc `QUIZ`. Trường `correct` được lưu khi soạn lựa chọn, không trả về trong JSON để tránh lộ đáp án. API lưu URL tài liệu và video, chưa tải tệp lên máy chủ.
- Đánh dấu thông báo bằng `PUT /api/notifications/{id}/read?read=true` hoặc `read=false`, không cần body.

## Khóa ghép và danh sách cá nhân

| Dữ liệu | Đường dẫn bản ghi | Cách dùng |
|---|---|---|
| Đánh giá | `/api/courses/reviews/{courseId}/{studentId}` | GET, PUT với `{"rating":5,"body":"Dễ hiểu"}`, DELETE. Điểm từ 1 đến 5. Có thể gửi thêm `instructorReply`. |
| Tiến độ | `/api/learning/progress/{enrollmentId}/{lessonId}` | GET, PUT với `{"playbackSeconds":45,"completed":false}`, DELETE. Server tự lưu thời gian truy cập. |
| Giỏ hàng | `/api/cart/{courseId}?studentId={uuid}` | PUT thêm, DELETE bỏ. Cả hai đều trả 204 khi gọi lặp lại. |
| Yêu thích | `/api/wishlist/{courseId}?studentId={uuid}` | PUT thêm, DELETE bỏ. Không cần body. |

Với đánh giá và tiến độ, PUT có thể tạo mới hoặc cập nhật. Lấy danh sách tại đường dẫn bỏ hai mã cuối và lọc bằng chính tên mã, ví dụ `GET /api/courses/reviews?courseId=react`. Giỏ hàng và yêu thích dùng `GET /api/cart?studentId={uuid}` hoặc `GET /api/wishlist?studentId={uuid}` trả về mảng mã khóa học. Học viên mẫu có ID `00000000-0000-4000-8000-000000000001`.

## 12 tài nguyên chỉ tra cứu

Dùng GET tại đường dẫn danh sách hoặc nối hậu tố để lấy chi tiết. Các bảng nghiệp vụ chưa có dữ liệu sẽ trả danh sách rỗng.

| Dữ liệu | Đường dẫn | Hậu tố chi tiết | Lọc danh sách |
|---|---|---|---|
| Vai trò | `/api/auth/roles` | `/{accountId}/{role}` | `accountId`, `role` |
| Thống kê khóa học | `/api/courses/stats` | `/{courseId}` | `courseId` |
| Đơn hàng | `/api/orders` | `/{id}` | `studentId`, `status` |
| Chi tiết đơn | `/api/orders/items` | `/{orderId}/{courseId}` | `orderId`, `courseId` |
| Thanh toán | `/api/payments` | `/{id}` | `orderId`, `status` |
| Hoàn tiền | `/api/payments/refunds` | `/{id}` | `paymentId`, `status` |
| Ghi danh | `/api/enrollments` | `/{id}` | `studentId`, `courseId`, `status` |
| Đăng ký lớp | `/api/live-classes/registrations` | `/{classId}/{studentId}` | `classId`, `studentId`, `status` |
| Bài nộp | `/api/assessments/submissions` | `/{id}` | `assessmentId`, `studentId` |
| Câu trả lời | `/api/assessments/answers` | `/{submissionId}/{questionId}` | `submissionId`, `questionId` |
| Chứng chỉ | `/api/certificates` | `/{id}` | `enrollmentId`, `code` |
| Báo cáo theo ngày | `/api/analytics/daily` | `/{reportDate}/{courseId}` | `reportDate`, `courseId` |

## Phạm vi và kiểm thử

- Các service dùng repository của chính mình. Database thực hành vẫn có khóa ngoại liên schema. Không có lời gọi service khác, producer, consumer, luồng xác nhận thanh toán, tự ghi danh, chấm điểm, cấp chứng chỉ hoặc cập nhật số liệu tổng hợp.
- Vite vẫn chuyển `/api` đến [API Node.js](../database/README.md#các-đường-dẫn-đã-kết-nối) cho trang cửa hàng. API Java phục vụ CRUD có phân trang và ID tham chiếu. Màn hình quản trị mẫu vẫn lưu thay đổi trên trình duyệt. Khi thử API Java, dùng cổng của service hoặc Gateway.
- Từ thư mục dự án sau khi đóng gói, chạy `npm.cmd run test:crud` để thử cả 13 JAR hoặc `npm.cmd run test:crud -- course order` để chọn service. [Bộ kiểm thử HTTP](../scripts/check-crud.mjs) khởi động từng service trên cổng tạm và tạo database riêng trong bộ nhớ. Các kiểm thử không sửa dữ liệu của bạn.
