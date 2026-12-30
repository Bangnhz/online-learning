import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Check, CheckCircle2, Circle, Download, Pause, Play, SkipForward } from 'lucide-react'
import { useShop, type Course } from '../shop'
import { initialProgress, usePreview, useProgress } from './state'
import { Back, Missing, Progress, Tabs } from './ui'

const lessons = [
  'Mục tiêu và lộ trình học',
  'Thiết lập môi trường thực hành',
  'Khái niệm nền tảng',
  'Thực hành dự án đầu tiên',
  'Tổng kết và tự đánh giá',
]
const duration = 90
const stamp = (second: number) => Math.floor(second / 60) + ':' + String(second % 60).padStart(2, '0')

function Lesson({ course, index, next }: { course: Course, index: number, next: () => void }) {
  const [position, seek] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [tab, setTab] = useState(0)
  const [note, write] = usePreview('notes.' + course.id + '.' + index, '')
  const [questions, save] = usePreview<string[]>('questions.' + course.id + '.' + index, [])
  const [draft, edit] = useState('')
  const title = lessons[index]
  const file = [course.title, title, course.description, '', 'Ghi chú', note].join('\n')
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => seek(value => Math.min(duration, value + 1)), 1000)
    return () => clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (position === duration) setPlaying(false)
  }, [position])
  const toggle = () => {
    if (position === duration) seek(0)
    setPlaying(!playing)
  }
  return <div className="st-stack">
    <div className="st-player">
      <img src={course.image} alt="" />
      <div className="st-center">
        <span>Trình phát mẫu · Bài {index + 1}</span>
        <h2>{title}</h2>
        <button onClick={toggle} aria-label={playing ? 'Tạm dừng' : 'Phát thử'}>
          {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
      </div>
      <div className="st-seek">
        <span>{stamp(position)}</span>
        <input aria-label="Tua bài học mẫu" type="range" min="0" max={duration}
          value={position} onChange={e => seek(Number(e.target.value))} />
        <span>{stamp(duration)}</span>
        <button onClick={next} disabled={index === lessons.length - 1} aria-label="Bài học kế tiếp">
          <SkipForward size={19} /></button>
      </div>
    </div>
    <Tabs tabs={['Tổng quan', 'Hỏi đáp', 'Ghi chú', 'Tài liệu']} selected={tab} onChange={setTab} />
    {tab === 0 && <div className="st-panel">
      <h2>{title}</h2>
      <p>{course.description}</p>
      <p>Giảng viên {course.instructor} · {course.level}</p>
    </div>}
    {tab === 1 && <form className="st-panel" onSubmit={e => {
      e.preventDefault()
      if (draft.trim()) save([draft.trim(), ...questions])
      edit('')
    }}>
      <label className="st-label">Câu hỏi cho bài học
        <textarea rows={3} value={draft} onChange={e => edit(e.target.value)} maxLength={1000} />
      </label>
      <button className="st-btn" disabled={!draft.trim()}>Lưu câu hỏi trên máy</button>
      {questions.map((question, i) => <p key={i}>{question}</p>)}
    </form>}
    {tab === 2 && <div className="st-panel">
      <label className="st-label">Ghi chú riêng cho bài {index + 1}
        <textarea rows={5} value={note} maxLength={3000} onChange={e => write(e.target.value)} />
      </label>
      <p>Ghi chú được lưu tự động trên trình duyệt này.</p>
    </div>}
    {tab === 3 && <div className="st-panel">
      <p>Tải nội dung tóm tắt và ghi chú cá nhân của bài học này.</p>
      <a className="st-link" download={'bai-' + (index + 1) + '.txt'}
        href={'data:text/plain;charset=utf-8,' + encodeURIComponent(file)}>
        <Download size={18} /> Tải tài liệu (.txt)
      </a>
    </div>}
  </div>
}

export function Player({ id }: { id: string }) {
  const { courses } = useShop()
  const course = courses.find(c => c.id === id)
  const index = courses.findIndex(c => c.id === id)
  const [progress, save] = useProgress()
  const percent = progress[id] ?? initialProgress[index] ?? 0
  const [done, check] = usePreview('lessons.' + id, lessons.map((_, i) => i * 20 < percent))
  const [current, select] = useState(Math.max(0, done.findIndex(v => !v)))
  if (!course) return <Missing />
  const toggle = () => {
    const completed = done.map((value, i) => i === current ? !value : value)
    check(completed)
    save({ ...progress, [id]: Math.round(completed.filter(Boolean).length / lessons.length * 100) })
  }
  return <>
    <Back to="/student/courses">Khóa học của tôi</Back>
    <h1>{course.title}</h1>
    <div className="st-split">
      <Lesson key={current} course={course} index={current} next={() => select(current + 1)} />
      <aside className="st-panel">
        <div className="st-flex"><h2>Nội dung học thử</h2><BookOpen size={20} /></div>
        <Progress value={percent} />
        {[0, 1].map(chapter =>
          <details key={chapter} open className="st-chapter">
            <summary>{chapter === 0 ? 'Chương 1 · Nhập môn' : 'Chương 2 · Thực hành'}</summary>
            {lessons.map((title, i) => (i < 3 ? 0 : 1) === chapter &&
              <button key={title} aria-current={current === i ? 'step' : undefined} onClick={() => select(i)}>
                {done[i] ? <CheckCircle2 color="#15803d" size={17} aria-label="Đã hoàn thành" /> : <Circle size={17} />}
                {i + 1}. {title}
              </button>)}
          </details>)}
        <button className={done[current] ? 'st-outline' : 'st-btn'} aria-pressed={done[current]} onClick={toggle}>
          <Check size={17} /> {done[current] ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}
        </button>
        <div className="st-flex">
          <Link className="st-link" to="/student/assignments">Bài tập</Link>
          <Link className="st-link" to="/student/quiz">Bài kiểm tra</Link>
        </div>
      </aside>
    </div>
  </>
}
