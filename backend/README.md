# Khung backend LearnHub

Mở `backend/pom.xml` trong IntelliJ IDEA để nhập cả 13 service và API Gateway. Mỗi service là một ứng dụng Spring Boot chạy độc lập với Java 21, Spring Boot 3.5.16 và JDBC. Gateway sử dụng Spring Cloud 2025.0.3, bản Server Web MVC.

**Phạm vi hiện tại** gồm định tuyến HTTP, kiểm tra sức khỏe, kết nối PostgreSQL tùy chọn, [33 Entity JPA](#entity-jpa), repository, service và [API CRUD cơ bản](API.md). Mở [course-crud.http](course-crud.http) để thử sau khi chạy `course --local`. Đăng nhập, phân quyền, Kafka producer, consumer và các luồng liên service vẫn dành cho phần thực hành của bạn. Các tiến trình mặc định chỉ lắng nghe tại `127.0.0.1`.

## Chạy nhanh trên Windows

Mở PowerShell tại `online-learning-platform/backend`. Dùng JDK 21 trở lên. Nếu máy đã có `JAVA_HOME` phù hợp, bỏ qua dòng thiết lập JDK. Dòng dưới dùng bản Corretto hiện có trên máy này và chỉ áp dụng trong cửa sổ PowerShell hiện tại.

```powershell
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\corretto-23.0.2"
.\mvnw.cmd verify
& "$env:JAVA_HOME\bin\java.exe" -jar .\services\course-service\target\course-service-0.1.0-SNAPSHOT.jar
```

Maven Wrapper tự tải Maven và các thư viện ở lần chạy đầu. Trên macOS và Linux, dùng `sh mvnw verify` và `java -jar services/course-service/target/course-service-0.1.0-SNAPSHOT.jar`. Trên Windows, nên giữ đường dẫn JAR tương đối vì một số JDK xử lý sai dấu tiếng Việt khi nhận đường dẫn tuyệt đối.

Trong cửa sổ khác, kiểm tra service đang chạy.

```powershell
Invoke-RestMethod http://127.0.0.1:8083/actuator/health
```

Kết quả mong đợi là `status = UP`. Có thể chạy riêng Gateway sau khi đã đặt `JAVA_HOME` ở cửa sổ thứ hai.

```powershell
& "$env:JAVA_HOME\bin\java.exe" -jar .\api-gateway\target\api-gateway-0.1.0-SNAPSHOT.jar
```

Gateway có đường dẫn sức khỏe riêng tại `http://127.0.0.1:8080/actuator/health`. Chỉ cần chạy service đang học. Dùng Ctrl+C để dừng từng tiến trình.

## Bản đồ định tuyến

Gateway chuyển nguyên đường dẫn tới service đích. Ví dụ, `/api/courses/react` đi tới `http://127.0.0.1:8083/api/courses/react`. Khi thiếu profile `postgres`, các API dữ liệu trả về 404. Nếu service đích chưa chạy, Gateway có thể báo lỗi kết nối.

| Module trong services/ | Cổng | Đường dẫn qua Gateway | Schema PostgreSQL |
|---|---:|---|---|
| `auth-service` | 8081 | `/api/auth` | `lh_auth` |
| `user-service` | 8082 | `/api/users` | `lh_users` |
| `course-service` | 8083 | `/api/courses` | `lh_catalog` |
| `cart-service` | 8084 | `/api/cart`, `/api/wishlist` | `lh_cart` |
| `order-service` | 8085 | `/api/orders` | `lh_orders` |
| `payment-service` | 8086 | `/api/payments` | `lh_payments` |
| `enrollment-service` | 8087 | `/api/enrollments` | `lh_enrollment` |
| `learning-service` | 8088 | `/api/learning` | `lh_learning` |
| `live-class-service` | 8089 | `/api/live-classes` | `lh_live` |
| `assessment-service` | 8090 | `/api/assessments` | `lh_assessment` |
| `certificate-service` | 8091 | `/api/certificates` | `lh_certificates` |
| `notification-service` | 8092 | `/api/notifications` | `lh_notifications` |
| `analytics-service` | 8093 | `/api/analytics` | `lh_analytics` |

Để đổi cổng, đặt `SERVER_PORT` cho riêng tiến trình service rồi đặt URL tương ứng cho Gateway, ví dụ `COURSE_SERVICE_URL=http://127.0.0.1:8183`. Xem [toàn bộ biến định tuyến](api-gateway/src/main/resources/application.yml).

## PostgreSQL

Mặc định các service chạy độc lập bằng cách tắt cấu hình tự động của DataSource. Profile `postgres` bật kết nối JDBC. [API dữ liệu](../database/README.md) thực thi migration và nạp dữ liệu mẫu khi khởi động.

Để thử JDBC với một service, chạy `npm.cmd run db -- --jdbc` và `npm.cmd run service -- course --local` tại thư mục dự án, trong hai cửa sổ PowerShell. Xem [hướng dẫn chạy cùng frontend](../README.md). Cổng PGlite này chỉ dùng cục bộ để học và không xác thực kết nối. Dùng PostgreSQL độc lập khi chạy nhiều service có JDBC cùng lúc.

Khi dùng PostgreSQL độc lập, đặt các biến dưới đây trong cửa sổ chạy service.

```powershell
$env:SPRING_PROFILES_ACTIVE = "postgres"
$env:DB_JDBC_URL = "jdbc:postgresql://127.0.0.1:5432/learnhub_dev"
$env:DB_USER = Read-Host "Tên tài khoản PostgreSQL"
$env:DB_PASSWORD = Read-Host "Mật khẩu PostgreSQL" -MaskInput
& "$env:JAVA_HOME\bin\java.exe" -jar .\services\course-service\target\course-service-0.1.0-SNAPSHOT.jar
```

`-MaskInput` cần PowerShell 7.1 trở lên. Các biến môi trường chỉ nên đặt tại máy phát triển. Tránh đưa mật khẩu vào tệp YAML, mã nguồn hoặc tham số dòng lệnh.

Mỗi service dùng tối đa 3 kết nối HikariCP. Profile `postgres` chọn schema qua `spring.datasource.hikari.schema`. JDBC health có thể xác nhận kết nối đến máy chủ nhưng không kiểm tra sự tồn tại của từng bảng. Tài khoản PostgreSQL phải được cấp quyền phù hợp, việc chọn schema chỉ đặt phạm vi tìm tên bảng mặc định. Phần Java không tự tạo hay sửa bảng.

## Entity JPA

Các service dùng Spring Data JPA từ [pom.xml của nhóm services](services/pom.xml). Mỗi service có package `entity` riêng. API Gateway chỉ chuyển tiếp yêu cầu HTTP và không có bảng dữ liệu. Xem [lược đồ PostgreSQL](../database/README.md#lược-đồ-dữ-liệu) để đối chiếu các bảng.

| Thư mục Entity | Các lớp ánh xạ bảng |
|---|---|
| [auth-service](services/auth-service/src/main/java/vn/learnhub/auth/entity/) | `Account`, `AccountRole` |
| [user-service](services/user-service/src/main/java/vn/learnhub/user/entity/) | `Profile`, `Instructor` |
| [course-service](services/course-service/src/main/java/vn/learnhub/course/entity/) | `Category`, `Topic`, `Course`, `CourseStats`, `Section`, `Lesson`, `Material`, `Review` |
| [cart-service](services/cart-service/src/main/java/vn/learnhub/cart/entity/) | `CartItem`, `WishlistItem` |
| [order-service](services/order-service/src/main/java/vn/learnhub/order/entity/) | `Coupon`, `Order`, `OrderItem` |
| [payment-service](services/payment-service/src/main/java/vn/learnhub/payment/entity/) | `Payment`, `Refund` |
| [enrollment-service](services/enrollment-service/src/main/java/vn/learnhub/enrollment/entity/) | `Enrollment` |
| [learning-service](services/learning-service/src/main/java/vn/learnhub/learning/entity/) | `LessonProgress`, `Note` |
| [live-class-service](services/live-class-service/src/main/java/vn/learnhub/liveclass/entity/) | `LiveClass`, `LiveSession`, `ClassRegistration` |
| [assessment-service](services/assessment-service/src/main/java/vn/learnhub/assessment/entity/) | `Assessment`, `Question`, `Choice`, `Submission`, `Answer` |
| [certificate-service](services/certificate-service/src/main/java/vn/learnhub/certificate/entity/) | `Certificate` |
| [notification-service](services/notification-service/src/main/java/vn/learnhub/notification/entity/) | `Notification` |
| [analytics-service](services/analytics-service/src/main/java/vn/learnhub/analytics/entity/) | `CourseDaily` |

Mỗi tham chiếu đến service khác chỉ lưu ID. Chẳng hạn, để lấy giảng viên của một khóa học, dùng `Course.getInstructorId()` làm mã tham chiếu đến hồ sơ do `user-service` quản lý. Khi tự viết API, hãy chọn các trường cần trả về trong DTO để tránh gửi dữ liệu nội bộ như `passwordHash` cho trình duyệt.

Chín bảng có khóa ghép dùng `@EmbeddedId` với Java record. Hai Entity `CartItem` và `WishlistItem` dùng chung kiểu `StudentCourseId` trong `cart-service`. PostgreSQL tính tổng đơn hàng sau khi thêm hoặc cập nhật, Hibernate đọc lại giá trị qua `Order.getTotal()`. Khi viết JPQL cho lớp `Order`, dùng tên Entity `PurchaseOrder` để tránh từ khóa `ORDER`.

### Ví dụ trong course-service

[Course.java](services/course-service/src/main/java/vn/learnhub/course/entity/Course.java) ánh xạ 13 cột của bảng `lh_catalog.courses` trong [001_catalog.sql](../database/migrations/001_catalog.sql). Khi bật profile `postgres`, Hibernate kiểm tra ánh xạ bằng `ddl-auto: validate`. Các thay đổi cấu trúc bảng vẫn được quản lý bằng migration.

- `id` là mã do ứng dụng đặt, ví dụ `react`. PostgreSQL sinh `display_order` và `created_at` khi ghi bản ghi mới.
- `instructorId` chứa UUID của giảng viên. Dữ liệu hồ sơ do `user-service` quản lý.
- [CourseStatusConverter](services/course-service/src/main/java/vn/learnhub/course/entity/CourseStatusConverter.java) chuyển đổi hai chiều giữa [CourseStatus](services/course-service/src/main/java/vn/learnhub/course/entity/CourseStatus.java) và giá trị chữ thường trong database, ví dụ `PUBLISHED` và `published`.

### Kiểm thử Entity

Từ thư mục `online-learning-platform`, chạy `npm.cmd run test:jpa` để kiểm thử lần lượt 13 service trên PGlite trong bộ nhớ. Lệnh này chạy riêng với `mvnw verify`. Script tự nạp migration và dữ liệu mẫu, không cần mở server trước.

Xem [CourseEntityIT](services/course-service/src/test/java/vn/learnhub/course/entity/CourseEntityIT.java) để đọc khóa học và ghi một bản nháp, [CartEntityIT](services/cart-service/src/test/java/vn/learnhub/cart/entity/CartEntityIT.java) để dùng khóa ghép và [OrderEntityIT](services/order-service/src/test/java/vn/learnhub/order/entity/OrderEntityIT.java) để đọc tổng tiền sau khi cập nhật.

## Đọc mã CRUD

1. Xem [CourseController](services/course-service/src/main/java/vn/learnhub/course/api/CourseController.java) và [CourseRequest](services/course-service/src/main/java/vn/learnhub/course/api/CourseRequest.java) để biết đường dẫn, bộ lọc và dữ liệu đầu vào. Các phương thức GET chi tiết, POST, PUT và DELETE nằm trong [CrudController](api-support/src/main/java/vn/learnhub/support/CrudController.java).
2. [CourseService](services/course-service/src/main/java/vn/learnhub/course/service/CourseService.java) kiểm tra giá, gán các trường được phép sửa và lọc danh sách. [CrudService](api-support/src/main/java/vn/learnhub/support/CrudService.java) quản lý giao dịch và ghi dữ liệu. [CourseRepository](services/course-service/src/main/java/vn/learnhub/course/repository/CourseRepository.java) dùng Spring Data JPA.
3. [api-support](api-support/src/main/java/vn/learnhub/support/) là thư viện Java dùng chung, không chạy thành server. Nó cung cấp phân trang, xử lý lỗi và các lớp CRUD cơ sở. Mỗi service quản lý Entity và repository riêng. Với dữ liệu chỉ được phép tra cứu như [đơn hàng](services/order-service/src/main/java/vn/learnhub/order/api/OrderController.java), controller chỉ khai báo GET.
4. Khi thêm chức năng cần DB, dùng `@Profile("postgres")` cho các bean phụ thuộc vào database. Chưa có Kafka, xử lý sự kiện hoặc tự động chuyển trạng thái giữa service.

## Kiểm tra sau khi thay đổi

```powershell
.\mvnw.cmd verify
node smoke-test.mjs
```

Lệnh đầu biên dịch và đóng gói 14 JAR. Lệnh thứ hai dùng Node.js 22 trở lên để khởi chạy các ứng dụng trên các cổng tạm, kiểm tra `/actuator/health` và thử 28 đường dẫn qua Gateway với máy chủ giả lập. Các tiến trình kiểm thử tự dừng và không truy cập cơ sở dữ liệu thật. Khi đổi phiên bản dự án, dùng `clean verify` để tránh có nhiều JAR trong cùng thư mục `target`.

Từ thư mục gốc, chạy `npm.cmd run test:jdbc` để kiểm tra kết nối của `course-service`. Dùng `npm.cmd run test:crud` để kiểm tra HTTP của 13 service đã đóng gói, hoặc `npm.cmd run test:crud -- course` cho riêng khóa học. Các bài kiểm thử này dùng PGlite trong bộ nhớ và không đụng tới dữ liệu đang lưu của dự án.
