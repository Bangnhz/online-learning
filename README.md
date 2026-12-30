# LearnHub

LearnHub là dự án thực hành về khóa học, thương mại điện tử và lớp trực tuyến. Frontend dùng React và Vite. Backend có 13 service Spring Boot, API Gateway và [các API CRUD](backend/API.md). Bạn có thể tự triển khai Kafka và các luồng nghiệp vụ liên service.

| Thư mục | Nội dung |
|---|---|
| `frontend/` | Giao diện Student, Instructor và Admin |
| [`database/`](database/README.md) | Lược đồ PostgreSQL, migration, dữ liệu mẫu và API dữ liệu cho frontend |
| [`backend/`](backend/README.md) | Maven, các service Spring Boot và bản đồ định tuyến Gateway |

## Chạy frontend

Từ thư mục dự án, dùng Node.js 22.13 trở lên.

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở [LearnHub](http://127.0.0.1:5173/). Vite chuyển các API khóa học, giỏ hàng và yêu thích đến tiến trình Node.js. Luồng này không cần chạy Spring Boot.

## Chạy backend

Dùng JDK 21 trở lên. Nếu cần, đặt `JAVA_HOME` thành thư mục JDK trên máy. Mở `backend/pom.xml` để nhập tất cả module vào IntelliJ IDEA. Có thể biên dịch và chạy từ PowerShell tại thư mục dự án.

```powershell
Push-Location backend
.\mvnw.cmd verify
Pop-Location

npm.cmd run service -- course
```

Kiểm tra [health của course-service](http://127.0.0.1:8083/actuator/health). Nếu cần chạy Gateway, mở cửa sổ PowerShell khác tại thư mục dự án và dùng `npm.cmd run service -- api-gateway`. Xem [danh sách service và cổng](backend/README.md#bản-đồ-định-tuyến).

## Thử kết nối JDBC

Sau khi biên dịch, để `DATABASE_URL` trống để dùng PGlite. Mở hai cửa sổ PowerShell tại thư mục dự án.

1. Chạy `npm.cmd run dev:jdbc` để mở frontend, API dữ liệu và cổng JDBC cục bộ. Nếu không cần frontend, dùng `npm.cmd run db -- --jdbc`. Dừng tiến trình `npm.cmd run dev` cũ trước khi chuyển chế độ vì cả hai dùng chung cổng và thư mục dữ liệu.
2. Chạy `npm.cmd run service -- course --local` để nối `course-service` vào schema `lh_catalog` qua cổng `55438`. Mở [health của service](http://127.0.0.1:8083/actuator/health) để kiểm tra.

Cổng PGlite mặc định tắt. Khi bật, nó chỉ lắng nghe trên máy này và không xác thực kết nối. Chỉ dùng một service JDBC với chế độ này. Nếu muốn chạy nhiều service JDBC đồng thời, cấu hình [PostgreSQL độc lập](database/README.md#dùng-postgresql-độc-lập).

Lệnh `npm.cmd run test:jdbc` kiểm tra Spring Boot đọc được bảng khóa học bằng một database thử trong bộ nhớ và tự dừng sau khi hoàn tất.

Khi chạy `course --local`, mở [danh sách khóa học của Spring Boot](http://127.0.0.1:8083/api/courses) hoặc chạy [ví dụ tạo, sửa và xóa khóa học](backend/course-crud.http). Xem [các API và trường dữ liệu](backend/API.md) để thử các service khác. Frontend vẫn dùng API Node.js cho cửa hàng và lưu các thay đổi quản trị mẫu trên trình duyệt.

Xem [33 Entity JPA theo từng service](backend/README.md#entity-jpa). Dùng `npm.cmd run test:jpa` để kiểm tra Hibernate và `npm.cmd run test:crud` để thử HTTP trên cả 13 service với database tạm.
