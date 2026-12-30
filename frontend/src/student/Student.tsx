import { useState } from 'react'
import { Link, NavLink, Route, Routes, useMatch, useParams } from 'react-router-dom'
import { ArrowRight, Award, Bell, BookOpen, CalendarDays, ChartNoAxesCombined, CirclePlay,
  ClipboardCheck, FilePenLine, Heart, LayoutGrid, ReceiptText, UserRound, Video } from 'lucide-react'
import { useShop } from '../shop'
import { LiveList, LiveDetails, Meeting, Schedule } from './Classes'
import { Player } from './Player'
import { Assignments, Quiz, Results } from './Assessments'
import { Certificates, Notifications, Profile } from './Account'
import { sessions } from './liveData'
import { initialProgress, useBookings, useProfile, useProgress } from './state'
import { Heading, Missing, Progress, SessionRow, Tabs } from './ui'
import './student.css'

const menu = [
  ['/student', 'Tổng quan', LayoutGrid],
  ['/student/courses', 'Khóa học của tôi', BookOpen],
  ['/student/schedule', 'Lịch học', CalendarDays],
  ['/live', 'Lớp trực tuyến', Video],
  ['/student/assignments', 'Bài tập', FilePenLine],
  ['/student/quiz', 'Bài kiểm tra', ClipboardCheck],
  ['/student/results', 'Kết quả học tập', ChartNoAxesCombined],
  ['/student/certificates', 'Chứng chỉ', Award],
  ['/wishlist', 'Yêu thích', Heart],
  ['/orders', 'Đơn hàng', ReceiptText],
  ['/student/notifications', 'Thông báo', Bell],
  ['/student/profile', 'Hồ sơ cá nhân', UserRound],
] as const

function Sidebar() {
  return <nav aria-label="Góc học tập" className="st-nav">
    {menu.map(([url, title, Icon]) =>
      <NavLink key={url} to={url} end><Icon size={19} /> {title}</NavLink>)}
  </nav>
}

function Dashboard() {
  const { courses } = useShop()
  const [progress] = useProgress()
  const [profile] = useProfile()
  const [bookings] = useBookings()
  const upcoming = sessions.filter(s => bookings[s.id] && bookings[s.id] !== 'full')
  const enrolled = courses.slice(0, 4)
  const ongoing = enrolled.find((c, i) => (progress[c.id] ?? initialProgress[i]) < 100) ?? enrolled[0]
  const count = enrolled.filter((c, i) => (progress[c.id] ?? initialProgress[i]) === 100).length
  if (!ongoing) return <Link className="st-link" to="/courses">Tìm khóa học đầu tiên</Link>
  return <>
    <Heading title={'Chào ' + profile.name.split(' ').at(-1) + '!'}>
      <Link className="st-link" to="/courses">Khám phá khóa học <ArrowRight size={17} /></Link>
    </Heading>
    <div className="st-feature">
      <img src={ongoing.image} alt="" />
      <div className="st-stack">
        <span className="st-kicker">{count === enrolled.length ? 'Ôn tập' : 'Tiếp tục học'}</span>
        <h2>{ongoing.title}</h2>
        <Progress value={progress[ongoing.id] ?? initialProgress[enrolled.indexOf(ongoing)]} />
        <Link className="st-btn" to={'/student/learn/' + ongoing.id}><CirclePlay size={19} /> Vào học</Link>
      </div>
    </div>
    <div className="st-stats">
      <Link to="/student/courses"><BookOpen /><strong>{enrolled.length}</strong>Khóa đã đăng ký</Link>
      <Link to="/student/results"><ClipboardCheck /><strong>{count}</strong>Khóa đã hoàn thành</Link>
      <Link to="/student/schedule"><CalendarDays /><strong>{upcoming.length}</strong>Buổi học sắp tới</Link>
    </div>
    <section className="st-panel">
      <div className="st-flex">
        <h2>Buổi học sắp tới</h2>
        <Link to="/student/schedule" className="st-link">Xem lịch <ArrowRight size={16} /></Link>
      </div>
      {upcoming.slice(0, 3).map(item =>
        <SessionRow key={item.id} item={item} booking={bookings[item.id]} />)}
      {!upcoming.length && <Link className="st-link" to="/live">Đăng ký lớp đầu tiên</Link>}
    </section>
  </>
}

function MyCourses() {
  const { courses } = useShop()
  const [progress] = useProgress()
  const [tab, setTab] = useState(0)
  const cards = courses.slice(0, 4)
    .map((course, i) => ({ course, percent: progress[course.id] ?? initialProgress[i] }))
    .filter(({ percent }) => tab === 0 || (tab === 1 ? percent < 100 : percent === 100))
  return <>
    <Heading title="Khóa học của tôi" />
    <Tabs tabs={['Tất cả', 'Đang học', 'Hoàn thành']} selected={tab} onChange={setTab} />
    <div className="st-grid">
      {cards.map(({ course, percent }) =>
        <Link key={course.id} className="st-card" to={'/student/learn/' + course.id}>
          <img src={course.image} alt="" />
          <div className="st-card-body">
            <h2>{course.title}</h2>
            <p>{course.instructor}</p>
            <Progress value={percent} />
            <span className="st-link">{percent < 100 ? 'Tiếp tục học' : 'Ôn lại'} <ArrowRight size={16} /></span>
          </div>
        </Link>)}
    </div>
    {!cards.length && <p>Bạn chưa có khóa học nào trong mục này.</p>}
  </>
}

export default function Student() {
  const { id } = useParams()
  const live = useMatch('/live/*')
  const learn = useMatch('/student/learn/:id')
  const meeting = useMatch('/student/meeting/:id')
  if (live || learn || meeting) {
    return <div className="st-area"><div className="st-wrap st-stack">
      {learn ? <Player key={learn.params.id} id={learn.params.id!} /> :
        meeting ? <Meeting key={meeting.params.id} id={meeting.params.id!} /> :
        id ? <LiveDetails key={id} id={id} /> : <LiveList />}
    </div></div>
  }
  return <div className="st-area">
    <div className="st-wrap st-layout">
      <Sidebar />
      <div className="st-stack">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="courses" element={<MyCourses />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="results" element={<Results />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </div>
    </div>
  </div>
}
