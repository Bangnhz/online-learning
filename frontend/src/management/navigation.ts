import {
  Award, BookOpen, CalendarDays, ChartColumn, ClipboardCheck, CreditCard, FileCheck2,
  FolderOpen, GraduationCap, LayoutDashboard, ListVideo, Megaphone, MessageSquareText,
  MonitorPlay, NotebookPen, PlusCircle, ReceiptText, Settings, Tags, TicketPercent,
  TrendingUp, UserRound, UserRoundCheck, Users, Video, Files, ListChecks, CircleHelp, type LucideIcon,
} from 'lucide-react'

export type Role = 'instructor' | 'admin'
type Menu = [slug: string, name: string, icon: LucideIcon, group?: string]

export const menus: Record<Role, Menu[]> = {
  instructor: [
    ['', 'Tổng quan', LayoutDashboard],
    ['courses', 'Khóa học của tôi', BookOpen, 'Giảng dạy'],
    ['create', 'Tạo khóa học', PlusCircle],
    ['curriculum', 'Giáo trình', ListVideo],
    ['materials', 'Tài liệu', Files],
    ['pricing', 'Giá bán', Tags],
    ['students', 'Học viên', Users],
    ['classes', 'Lớp trực tuyến', Video, 'Lớp học'],
    ['schedule', 'Lịch giảng dạy', CalendarDays],
    ['meeting', 'Phòng giảng dạy', MonitorPlay],
    ['assignments', 'Bài tập', NotebookPen, 'Đánh giá'],
    ['grading', 'Chấm bài', ClipboardCheck],
    ['quizzes', 'Bài kiểm tra', FileCheck2],
    ['questions', 'Câu hỏi', CircleHelp],
    ['choices', 'Đáp án', ListChecks],
    ['reviews', 'Phản hồi học viên', MessageSquareText],
    ['revenue', 'Doanh thu', TrendingUp, 'Tài khoản'],
    ['profile', 'Hồ sơ giảng viên', UserRound],
  ],
  admin: [
    ['', 'Tổng quan', LayoutDashboard],
    ['users', 'Người dùng', Users, 'Quản lý'],
    ['instructors', 'Giảng viên', UserRoundCheck],
    ['courses', 'Khóa học', BookOpen],
    ['categories', 'Danh mục', FolderOpen],
    ['topics', 'Chủ đề', Tags],
    ['classes', 'Lớp trực tuyến', Video],
    ['schedule', 'Lịch học', CalendarDays],
    ['certificates', 'Chứng chỉ', Award],
    ['orders', 'Đơn hàng', ReceiptText, 'Giao dịch'],
    ['payments', 'Thanh toán', CreditCard],
    ['coupons', 'Mã giảm giá', TicketPercent],
    ['revenue', 'Doanh thu', TrendingUp, 'Báo cáo'],
    ['students', 'Học viên', GraduationCap],
    ['performance', 'Hiệu quả đào tạo', ChartColumn],
    ['notifications', 'Thông báo', Megaphone, 'Hệ thống'],
    ['settings', 'Cài đặt nền tảng', Settings],
  ],
}
