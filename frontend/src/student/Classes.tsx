import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, Clock3, Mic, MicOff, PhoneOff,
  Send, UsersRound, Video, VideoOff } from 'lucide-react'
import { useShop } from '../shop'
import { bookingLabels, useBookings, useProfile, type Booking } from './state'
import { clock, dayKey, formatSession, sessions, shiftDay } from './liveData'
import { Back, Heading, Missing, SessionRow, Tabs } from './ui'

export function LiveList() {
  const { courses } = useShop()
  const [bookings] = useBookings()
  const [tab, setTab] = useState(0)
  const slots = sessions.filter(item => tab === 0 || (tab === 1
    ? item.taken < item.capacity && !bookings[item.id] : bookings[item.id] === 'confirmed'))
  return <>
    <div className="st-hero">
      <div>
        <span className="st-kicker">LearnHub Live</span>
        <h1>Lớp học trực tuyến</h1>
        <p>Chọn ca phù hợp, thực hành và trao đổi trực tiếp với giảng viên.</p>
      </div>
      <Link className="st-btn" to="/student/schedule"><CalendarCheck size={19} />Lịch học của tôi</Link>
    </div>
    <Tabs tabs={['Tất cả các buổi', 'Còn chỗ', 'Đã giữ chỗ']} selected={tab} onChange={setTab} />
    <div className="st-grid st-live-cards">
      {slots.map(item => {
        const course = courses.find(c => c.id === item.courseId)
        const booking = bookings[item.id]
        if (!course) return null
        return <Link key={item.id} to={'/live/' + item.id} className="st-card">
          <img src={course.image} alt="" />
          <div className="st-card-body">
            <div className="st-flex">
              <span className="st-small"><Clock3 size={16} /> {formatSession(item.start)}</span>
              <span className="st-badge">{item.minutes} phút</span>
            </div>
            <h2>{item.title}</h2>
            <p>{course.instructor}</p>
            <div className="st-flex">
              <span className="st-small"><UsersRound size={17} />
                {booking ? bookingLabels[booking] : item.capacity > item.taken ? 'Còn ' + (item.capacity - item.taken) + ' chỗ' : 'Hết chỗ'}
              </span>
              <span className="st-link">Xem lớp <ArrowRight size={16} /></span>
            </div>
          </div>
        </Link>
      })}
    </div>
    {!slots.length && <p>Không có buổi học phù hợp.</p>}
  </>
}

export function LiveDetails({ id }: { id: string }) {
  const { courses } = useShop()
  const [bookings, save] = useBookings()
  const item = sessions.find(s => s.id === id)
  const course = courses.find(c => c.id === item?.courseId)
  if (!item || !course) return <Missing />
  const booking = bookings[id]
  const update = (value?: Booking) => {
    const next = { ...bookings }
    if (value) next[id] = value
    else delete next[id]
    save(next)
  }
  const remaining = item.capacity - item.taken
  return <>
    <Back to="/live">Tất cả lớp trực tuyến</Back>
    <div className="st-split">
      <div className="st-stack">
        <img className="st-cover" src={course.image} alt="" />
        <h1>{item.title}</h1>
        <p>Giảng viên {course.instructor} · {item.minutes} phút · {course.level}</p>
        <p>{course.description}</p>
        <Link to={'/courses/' + course.id} className="st-link">Xem khóa học <ArrowRight size={17} /></Link>
      </div>
      <aside className="st-panel">
        <h2>Chọn buổi học</h2>
        {sessions.filter(s => s.courseId === item.courseId).map(slot =>
          <Link to={'/live/' + slot.id} key={slot.id}
            className="st-slot" aria-current={id === slot.id ? 'page' : undefined}>
            <strong>{formatSession(slot.start)}</strong>
            <span>{bookings[slot.id] ? bookingLabels[bookings[slot.id]] :
              slot.capacity === slot.taken ? 'Hết chỗ' : 'Còn ' + (slot.capacity - slot.taken) + ' chỗ'}</span>
          </Link>)}
        {!booking ? <button className="st-btn" disabled={!remaining} onClick={() => update('pending')}>
          {remaining ? 'Đăng ký buổi này' : 'Hết chỗ'}
        </button> : <>
          <p role="status">{booking === 'confirmed' ? 'Buổi học đã được thêm vào lịch.' :
            booking === 'pending' ? 'Đã gửi yêu cầu giữ chỗ trong bản mẫu.' : 'Hãy chọn một buổi khác.'}</p>
          {booking === 'confirmed' &&
            <Link to={'/student/meeting/' + id} className="st-btn"><Video size={19} /> Vào phòng học thử</Link>}
          <label className="st-label">Trạng thái đăng ký mẫu
            <select value={booking} onChange={e => update(e.target.value as Booking)}>
              {Object.entries(bookingLabels).map(([key, label]) =>
                <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <button className="st-outline" onClick={() => update()}>Hủy đăng ký mẫu</button>
        </>}
        <Link className="st-link" to="/student/schedule">Lịch học của tôi <ArrowRight size={17} /></Link>
      </aside>
    </div>
  </>
}

function monthOf(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1)
}

export function Schedule() {
  const [bookings] = useBookings()
  const booked = sessions.filter(s => bookings[s.id] && bookings[s.id] !== 'full')
  const [focus, setFocus] = useState(booked[0]?.start ?? new Date())
  const [mode, setMode] = useState(1)
  const first = mode === 2 ? monthOf(focus, 0) : focus
  const from = mode === 0 ? focus : shiftDay(first, -((first.getDay() + 6) % 7))
  const days = Array.from({ length: [1, 7, 42][mode] }, (_, i) => shiftDay(from, i))
  const move = (step: number) => setFocus(mode === 2 ? monthOf(focus, step) : shiftDay(focus, step * days.length))
  const shown = booked.filter(s => mode === 2 ?
    s.start.getFullYear() === focus.getFullYear() && s.start.getMonth() === focus.getMonth() :
    days.some(day => dayKey(day) === dayKey(s.start)))
  const today = dayKey(new Date())
  return <>
    <Heading title="Lịch học">
      <Link className="st-btn" to="/live">Tìm lớp trực tuyến <ArrowRight size={17} /></Link>
    </Heading>
    <div className="st-flex">
      <Tabs tabs={['Ngày', 'Tuần', 'Tháng']} selected={mode} onChange={setMode} />
      <button className="st-outline" onClick={() => setFocus(new Date())}>Hôm nay</button>
    </div>
    <div className="st-panel">
      <div className="st-flex">
        <button className="st-icon" aria-label="Trước" onClick={() => move(-1)}><ChevronLeft /></button>
        <h2>{mode === 0 ? focus.toLocaleDateString('vi-VN') :
          'Tháng ' + (focus.getMonth() + 1) + ' năm ' + focus.getFullYear()}</h2>
        <button className="st-icon" aria-label="Sau" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      {mode !== 0 && <div className="st-calendar">
        {['T2','T3','T4','T5','T6','T7','CN'].map(label => <span key={label}>{label}</span>)}
        {days.map(day => {
          const key = dayKey(day)
          const slots = booked.filter(s => dayKey(s.start) === key)
          return <button key={key}
            className={day.getMonth() !== focus.getMonth() ? 'st-dim' : ''}
            aria-label={day.toLocaleDateString('vi-VN') + ', ' + slots.length + ' buổi'}
            aria-current={key === today ? 'date' : undefined}
            onClick={() => { setFocus(day); setMode(0) }}>
            {day.getDate()}
            {slots.length > 0 && <small>{mode === 1 ? clock(slots[0].start) : '•'}</small>}
          </button>
        })}
      </div>}
    </div>
    <section className="st-panel">
      <h2>Buổi học đã đăng ký</h2>
      {shown.map(item => <SessionRow key={item.id} item={item} booking={bookings[item.id]} />)}
      {!shown.length && <p>Không có buổi học trong khoảng thời gian này.</p>}
    </section>
  </>
}

export function Meeting({ id }: { id: string }) {
  const { courses } = useShop()
  const [profile] = useProfile()
  const [bookings] = useBookings()
  const [mic, setMic] = useState(false)
  const [camera, setCamera] = useState(false)
  const [messages, setMessages] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const item = sessions.find(s => s.id === id)
  const course = courses.find(c => c.id === item?.courseId)
  if (!item || !course) return <Missing />
  if (bookings[id] !== 'confirmed') return <>
    <Heading title="Chưa xác nhận chỗ" />
    <Back to={'/live/' + id}>Xem đăng ký lớp</Back>
  </>
  const Camera = camera ? Video : VideoOff
  const Audio = mic ? Mic : MicOff
  return <>
    <Heading title={item.title}><span className="st-badge">Phòng học thử</span></Heading>
    <div className="st-split">
      <section className="st-room">
        <div className="st-host">
          <span>{course.instructor.split(' ').at(-1)?.charAt(0)}</span>
          <h2>{course.instructor}</h2>
          <p>Giảng viên</p>
        </div>
        <div className="st-self"><Camera size={16} />{profile.name} <Audio size={16} /></div>
        <div className="st-controls">
          <button aria-pressed={mic} onClick={() => setMic(!mic)}><Audio size={19} />{mic ? 'Tắt mic' : 'Bật mic'}</button>
          <button aria-pressed={camera} onClick={() => setCamera(!camera)}><Camera size={19} />{camera ? 'Tắt camera' : 'Bật camera'}</button>
          <Link to="/student/schedule"><PhoneOff size={19} /> Rời lớp</Link>
        </div>
      </section>
      <section className="st-panel">
        <h2>Trò chuyện</h2>
        <p>Phòng mẫu chỉ hiển thị tin nhắn trên máy bạn. Mic và camera đều được mô phỏng.</p>
        <div className="st-chat" role="log">
          {messages.map((message, i) => <span key={i}>{message}</span>)}
        </div>
        <form className="st-compose" onSubmit={e => {
          e.preventDefault()
          if (draft.trim()) setMessages([...messages, draft.trim()])
          setDraft('')
        }}>
          <input aria-label="Nhập tin nhắn" placeholder="Nhập tin nhắn…" value={draft}
            maxLength={500} onChange={e => setDraft(e.target.value)} />
          <button className="st-btn" aria-label="Gửi" disabled={!draft.trim()}><Send size={18} /></button>
        </form>
      </section>
    </div>
  </>
}
