import type { Role } from './navigation'

export type Row = { id: string; [key: string]: string }
export type Records = Record<string, Row[]>
export type Save = (values: Record<string,string>, id?: string, remove?: boolean) => Promise<void>
type Kind = 'read' | 'text' | 'number' | 'email' | 'textarea' | 'optional' | 'roles' | 'datetime-local' | 'optional-date' | 'optional-number' | 'optional-text'
export type Option = { value: string, label: string }
export type Field = [key: string, name: string, type?: Kind | Option[], max?: number]
export interface ListSpec {
  title: string
  columns: string[]
  fields: Field[]
  create?: string
  allowRemove?: boolean
  readOnly?: boolean
  blocked?: string
}

export const unique = (values: string[]) => [...new Set(values.filter(Boolean))]
export const dateLabel = (iso: string) => iso ? new Date(iso).toLocaleDateString('vi-VN') : '—'
export const timeLabel = (iso: string) => iso ? new Date(iso).toLocaleTimeString('vi-VN', {hour:'2-digit',minute:'2-digit'}) : '—'
export const timestamp = (iso: string) => iso ? timeLabel(iso) + ' · ' + dateLabel(iso) : '—'

const labels: Record<string,string> = {
  student:'Học viên', instructor:'Giảng viên', admin:'Quản trị viên',
  active:'Hoạt động', locked:'Đã khóa', pending:'Đang chờ', approved:'Đã duyệt', rejected:'Từ chối',
  draft:'Bản nháp', published:'Đã xuất bản', hidden:'Đã ẩn',
  open:'Đang mở', closed:'Đã đóng', cancelled:'Đã hủy', completed:'Đã hoàn thành',
  scheduled:'Đã lên lịch', live:'Đang diễn ra', ended:'Đã kết thúc', issued:'Đã cấp', revoked:'Đã thu hồi',
  paid:'Đã thanh toán', failed:'Thất bại', refunded:'Đã hoàn tiền', succeeded:'Thành công',
  disabled:'Tạm ngưng', expired:'Hết hạn', read:'Đã đọc', unread:'Chưa đọc', waiting:'Chờ phản hồi',
  replied:'Đã phản hồi', graded:'Đã chấm', ungraded:'Chờ chấm', true:'Có', false:'Không',
}
export const labelFor = (value:string) => Object.hasOwn(labels,value) ? labels[value] : value
export const options = (...values:string[]) => values.map(value=>({ value, label: labelFor(value) }))
export const references = (rows:Row[] = [], key = 'name') => rows.map(r=>({value:r.id, label:r[key]}))
export const levels = options('Cơ bản','Trung cấp','Nâng cao','Mọi trình độ')
export const status = (...choices:string[]):Field => ['status','Trạng thái',options(...choices)]
export const yesNo = options('false','true')

export function specs(role: Role, records: Records, editing: boolean): Record<string,ListSpec> {
  const admin = role === 'admin'
  const name:Field = ['name','Họ tên','read']
  const course:Field = ['course','Khóa học','read']
  const state:Field = ['status','Trạng thái','read']
  const courseRef:Field = editing ? course : ['courseId','Khóa học',references(records.courses)]
  const lessonOptions = records.curriculum?.map(r=>({value:r.id,label:[r.course,r.chapter,r.name].join(' / ')}))
  const needCourse = !records.courses?.length ? 'Hãy tạo một khóa học trước.' : undefined
  const assessmentFields:Field[] = [['name','Tiêu đề'],courseRef,['content','Hướng dẫn','optional'],
    ['minutes','Thời lượng (phút)','optional-number'],['deadline','Hạn nộp','optional-date']]
  const classState = status('open','closed','cancelled','completed')
  const classCourse:Field = editing ? course : ['courseId','Khóa học',[...references(records.courses),{value:'none',label:'Lớp độc lập'}]]
  const orderFields:Field[] = [['id','Mã đơn','read'],name,course,['date','Ngày tạo','read'],['price','Số tiền','read'],state]
  return {
    users: {
      title:'Thông tin người dùng',columns:['name','email','role','status'],create:'Thêm người dùng',
      fields:[['name','Họ tên'],['email','Email','email'],['role','Vai trò','roles'],status('active','locked','pending')],
    },
    instructors: {
      title:'Hồ sơ giảng viên',columns:['name','email','count','status'],
      fields:[name,['email','Email','read'],['count','Khóa học','read'],['qualifications','Bằng cấp và chuyên môn','optional'],status('pending','approved','rejected')],
    },
    courses: {
      title:admin?'Duyệt khóa học':'Thông tin khóa học',
      columns:admin?['name','instructor','category','status']:['name','students','price','status'],
      fields:admin ? [
        ['name','Khóa học','read'],['instructor','Giảng viên','read'],['category','Danh mục','read'],['topic','Chủ đề','read'],
        ['description','Mô tả','read'],['price','Giá bán','read'],status('draft','pending','published','rejected','hidden'),
      ] : [
        ['name','Tên khóa học'],['topicId','Danh mục / Chủ đề',references(records.topics,'label')],['level','Trình độ',levels],
        ['image','Đường dẫn ảnh bìa'],['description','Mô tả','optional'],status('draft','pending'),
      ],
    },
    pricing: {
      title:'Cài đặt giá',columns:['name','listPrice','price'],
      fields:[['name','Khóa học','read'],['listPrice','Giá niêm yết (đ)','number'],['price','Giá bán (đ)','number']],
    },
    categories: {
      title:'Danh mục',columns:['name','topics','count'],create:'Thêm danh mục',allowRemove:true,
      fields:[['name','Tên danh mục']],
    },
    topics: {
      title:'Chủ đề',columns:['name','category','count'],create:'Thêm chủ đề',allowRemove:true,
      blocked:records.categories?.length ? undefined : 'Hãy thêm danh mục trước.',
      fields:[['name','Tên chủ đề'],['categoryId','Danh mục',references(records.categories)]],
    },
    students: {
      title:'Tiến độ học tập',columns:['name','course','progress','score','status'],readOnly:true,
      fields:[name,course,['progress','Tiến độ','read'],['score','Điểm trung bình','read'],state],
    },
    classes: {
      title:'Lớp trực tuyến',columns:['name','course',admin?'instructor':'enrolled','status'],create:admin?undefined:'Tạo lớp',allowRemove:!admin,
      fields:admin ? [['name','Tên lớp','read'],course,['instructor','Giảng viên','read'],['enrolled','Sĩ số','read'],classState]
        : [['name','Tên lớp'],classCourse,['seats','Số chỗ','number'],classState],
    },
    schedule: {
      title:'Buổi học',columns:['name','startsAt','endsAt','status'],create:admin?undefined:'Đặt lịch',allowRemove:!admin,readOnly:admin,
      blocked:records.classes?.length ? undefined : 'Hãy tạo lớp trước khi đặt lịch.',
      fields:[editing?['name','Lớp học','read']:['classId','Lớp học',references(records.classes)],
        ['startsAt','Bắt đầu',admin?'read':'datetime-local'],['endsAt','Kết thúc',admin?'read':'datetime-local'],
        ['link','Đường dẫn phòng họp',admin?'read':'optional-text'],admin?state:status('scheduled','live','ended','cancelled')],
    },
    orders: {
      title:'Chi tiết đơn hàng',columns:['id','name','date','price','status'],fields:orderFields,readOnly:true,
    },
    payments: {
      title:'Chi tiết giao dịch',columns:['id','order','method','price','status'],readOnly:true,
      fields:[['id','Mã giao dịch','read'],['order','Mã đơn','read'],name,['method','Phương thức','read'],['price','Số tiền','read'],
        ['date','Ngày tạo','read'],['paidAt','Thời điểm thanh toán','read'],state],
    },
    coupons: {
      title:'Mã giảm giá',columns:['name','discount','endsAt','status'],create:'Tạo mã',allowRemove:true,
      fields:[['name','Mã giảm giá',editing?'read':'text'],['discount','Giảm giá (%)','number',100],['startsAt','Bắt đầu','datetime-local'],
        ['endsAt','Hạn dùng','datetime-local'],['enabled','Kích hoạt',options('true','false')]],
    },
    certificates: {
      title:'Chứng chỉ',columns:['code','name','course','date','status'],readOnly:true,
      fields:[['code','Mã chứng chỉ','read'],name,course,['date','Ngày cấp','read'],['link','Tệp chứng chỉ','read'],state],
    },
    notifications: {
      title:'Thông báo',columns:['name','audience','date','status'],create:'Soạn thông báo',allowRemove:true,
      blocked:records.recipients?.length ? undefined : 'Hãy tạo hồ sơ người nhận trước.',
      fields:[['name','Tiêu đề'],editing?['audience','Người nhận','read']:['recipientId','Người nhận',references(records.recipients)],
        ['content','Nội dung','textarea'],['link','Đường dẫn','optional-text']],
    },
    curriculum: {
      title:'Bài học',columns:['name','chapter','course','position'],create:'Thêm bài học',allowRemove:true,blocked:needCourse,
      fields:[courseRef,['chapter','Tên chương',editing?'read':'text'],['name','Tên bài học'],['video','Đường dẫn video','optional-text'],
        ['content','Nội dung','optional'],['preview','Cho phép xem trước',yesNo]],
    },
    materials: {
      title:'Tài liệu',columns:['name','lesson','course'],create:'Thêm tài liệu',allowRemove:true,
      blocked:lessonOptions?.length ? undefined : 'Hãy tạo bài học trước.',
      fields:[editing?['lesson','Bài học','read']:['lessonId','Bài học',lessonOptions],['name','Tên tài liệu'],['link','Đường dẫn tệp']],
    },
    assignments: {
      title:'Bài tập',columns:['name','course','deadline'],create:'Tạo bài tập',allowRemove:true,fields:assessmentFields,blocked:needCourse,
    },
    grading: {
      title:'Chấm bài',columns:['name','assignment','score','status'],
      fields:[name,['assignment','Bài tập','read'],['attempt','Lần nộp','read'],['content','Bài làm','read'],['link','Tệp đính kèm','read'],
        ['score','Điểm (0–10)','number',10],['note','Nhận xét','optional']],
    },
    quizzes: {
      title:'Đề kiểm tra',columns:['name','course','questions','deadline'],create:'Tạo đề kiểm tra',allowRemove:true,fields:assessmentFields,blocked:needCourse,
    },
    questions: {
      title:'Câu hỏi',columns:['name','quiz','position','choices'],create:'Thêm câu hỏi',allowRemove:true,
      blocked:records.quizzes?.length ? undefined : 'Hãy tạo đề kiểm tra trước.',
      fields:[editing?['quiz','Đề kiểm tra','read']:['assessmentId','Đề kiểm tra',records.quizzes?.map(r=>({value:r.id,label:r.course+' / '+r.name}))],
        ['position','Thứ tự','number'],['name','Câu hỏi','textarea']],
    },
    choices: {
      title:'Đáp án',columns:['name','question','quiz','correct'],create:'Thêm đáp án',allowRemove:true,
      blocked:records.questions?.length ? undefined : 'Hãy tạo câu hỏi trước.',
      fields:[editing?['question','Câu hỏi','read']:['questionId','Câu hỏi',records.questions?.map(r=>({value:r.id,label:r.quiz+' / '+r.name}))],
        ['name','Đáp án'],['correct','Đáp án đúng',yesNo]],
    },
    reviews: {
      title:'Đánh giá của học viên',columns:['name','course','rating','status'],
      fields:[name,course,['rating','Đánh giá','read'],['content','Nhận xét','read'],['note','Phản hồi','optional']],
    },
  }
}
