import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Bell, Check, Printer } from 'lucide-react'
import { useShop } from '../shop'
import { usePreview, useProfile } from './state'
import { Heading, Tabs } from './ui'

const alerts = [
  { title: 'Bài tập mới', text: 'Thực hành xây dựng danh sách sản phẩm với React.', to: '/student/assignments' },
  { title: 'Lịch học trực tuyến', text: 'Xem các lớp đã đăng ký và buổi học sắp tới.', to: '/student/schedule' },
  { title: 'Chứng chỉ hoàn thành', text: 'Chứng chỉ Flutter mẫu đã sẵn sàng.', to: '/student/certificates' },
]

export function Notifications() {
  const [read, save] = usePreview<number[]>('read', [])
  const [tab, setTab] = useState(0)
  const unread = alerts.filter((_, i) => !read.includes(i)).length
  return <>
    <Heading title="Thông báo">
      <button className="st-outline" disabled={!unread} onClick={() => save(alerts.map((_, i) => i))}>
        <Check size={17} />Đánh dấu đã đọc hết
      </button>
    </Heading>
    <Tabs selected={tab} onChange={setTab} tabs={['Tất cả', 'Chưa đọc (' + unread + ')']} />
    {alerts.map((item, i) => {
      const viewed = read.includes(i)
      const open = () => { if (!viewed) save([...read, i]) }
      if (tab && viewed) return null
      return <section key={item.title} className="st-panel">
        <div className="st-flex">
          <h2>{item.title}</h2>
          {!viewed && <span className="st-badge"><Bell size={14} />Mới</span>}
        </div>
        <p>{item.text}</p>
        <div className="st-flex">
          <Link onClick={open} className="st-link" to={item.to}>Xem chi tiết <ArrowRight size={16} /></Link>
          <button className="st-link" onClick={() => viewed ? save(read.filter(id => id !== i)) : open()}>
            {viewed ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
          </button>
        </div>
      </section>
    })}
    {tab > 0 && !unread && <p>Bạn đã đọc hết thông báo.</p>}
  </>
}

export function Certificates() {
  const { courses } = useShop()
  const [profile] = useProfile()
  const [status, change] = useState('issued')
  const course = courses[3]
  if (!course) return <><Heading title="Chứng chỉ" /><p>Bạn chưa có chứng chỉ nào.</p></>
  return <>
    <Heading title="Chứng chỉ" />
    <div className="st-panel">
      <div className="st-flex">
        <h2>{course.title}</h2>
        <label className="st-label">Trạng thái mẫu
          <select value={status} onChange={e => change(e.target.value)}>
            <option value="ready">Đủ điều kiện</option>
            <option value="pending">Đang cấp chứng chỉ</option>
            <option value="issued">Đã cấp</option>
          </select>
        </label>
      </div>
      {status === 'issued' ? <>
        <section className="st-certificate">
          <Award size={58} />
          <span className="st-kicker">LearnHub · Bản mẫu</span>
          <h2>Chứng chỉ hoàn thành</h2>
          <strong>{profile.name}</strong>
          <p>đã hoàn thành khóa học</p>
          <h3>{course.title}</h3>
          <span>Giảng viên {course.instructor} · LH-DEMO-2026</span>
        </section>
        <button className="st-btn" onClick={() => window.print()}>
          <Printer size={17} />In hoặc lưu PDF
        </button>
      </> : <p role="status">{status === 'ready' ? 'Bạn đã đủ điều kiện nhận chứng chỉ.' :
        'Chứng chỉ đang được tạo. Bạn sẽ nhận được thông báo khi hoàn tất.'}</p>}
    </div>
  </>
}

export function Profile() {
  const [profile, save] = useProfile()
  const [draft, edit] = useState(profile)
  const [message, notify] = useState('')
  const [tab, setTab] = useState(0)
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 512 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
      notify('Hãy chọn ảnh PNG, JPG hoặc WebP không quá 512 KB.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => edit(value => ({ ...value, picture: String(reader.result) }))
    reader.readAsDataURL(file)
  }
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (tab) {
      const data = new FormData(event.currentTarget)
      if (data.get('new') !== data.get('confirm')) {
        notify('Mật khẩu xác nhận chưa trùng khớp.')
        return
      }
      event.currentTarget.reset()
      notify('Hai giá trị trùng khớp. Bản mẫu không lưu hoặc đổi mật khẩu.')
    } else {
      if (!draft.name.trim()) return notify('Hãy điền họ tên.')
      save({ ...draft, name: draft.name.trim() })
      notify('Đã lưu hồ sơ mẫu trên thiết bị này.')
    }
  }
  return <>
    <Heading title="Hồ sơ cá nhân" />
    <Tabs tabs={['Thông tin', 'Mật khẩu']} selected={tab} onChange={i => { setTab(i); notify('') }} />
    <form key={tab} className="st-panel" onSubmit={submit} onChange={() => notify('')}>
      {tab === 0 ? <>
        <div className="st-actions">
          <div className="st-photo">
            {draft.picture ? <img alt="Ảnh đại diện" src={draft.picture} /> : draft.name.slice(0, 1)}
          </div>
          <label className="st-label">Ảnh đại diện · Tối đa 512 KB
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={choose} />
          </label>
        </div>
        <label className="st-label">Họ và tên
          <input value={draft.name} required maxLength={60} autoComplete="name"
            onChange={e => edit({ ...draft, name: e.target.value })} />
        </label>
        <label className="st-label">Email
          <input value={draft.email} required type="email" autoComplete="email"
            onChange={e => edit({ ...draft, email: e.target.value })} />
        </label>
        <label className="st-label">Điện thoại
          <input value={draft.phone} type="tel" autoComplete="tel" maxLength={20}
            onChange={e => edit({ ...draft, phone: e.target.value })} />
        </label>
        <label className="st-label">Giới thiệu
          <textarea rows={3} value={draft.bio} maxLength={500}
            onChange={e => edit({ ...draft, bio: e.target.value })} />
        </label>
        <button className="st-btn">Lưu thay đổi</button>
      </> : <>
        <p>Chỉ dùng dữ liệu thử. Chức năng này kiểm tra hai ô nhập trên máy, chưa kết nối tài khoản.</p>
        <label className="st-label">Mật khẩu mẫu mới
          <input type="password" minLength={8} name="new" autoComplete="new-password" required />
        </label>
        <label className="st-label">Xác nhận mật khẩu mẫu
          <input type="password" minLength={8} name="confirm" autoComplete="new-password" required />
        </label>
        <button className="st-btn">Kiểm tra</button>
      </>}
      {message && <p role="status">{message}</p>}
    </form>
  </>
}
