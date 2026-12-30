import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, Clock3, FilePenLine } from 'lucide-react'
import { useShop } from '../shop'
import { formatSession, shiftDay } from './liveData'
import { initialProgress, usePreview, useProgress } from './state'
import { Heading, Progress } from './ui'

const tasks = [
  'Tạo giao diện danh sách sản phẩm bằng React, có ô tìm kiếm và nút thêm vào giỏ hàng.',
  'Viết chương trình Python tính tổng doanh thu và tìm sản phẩm bán chạy nhất từ bảng giao dịch.',
  'Thiết kế hai màn hình đăng nhập và trang chủ bằng Figma, kèm luồng chuyển màn hình.',
]
type Submission = { note: string, file: string, time: string }

function useSubmissions() {
  return usePreview<Record<string, Submission>>('submissions', {})
}

function useQuiz() {
  return usePreview<string[]>('quiz-answers', [])
}

export function Assignments() {
  const { courses } = useShop()
  const [submissions, save] = useSubmissions()
  const [active, choose] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('file') as File
    const note = String(form.get('note')).trim()
    save({ ...submissions, [id]: { file: file.name, note, time: formatSession(new Date()) } })
    choose('')
  }
  return <>
    <Heading title="Bài tập"><Link className="st-link" to="/student/results">Xem kết quả <ArrowRight size={17} /></Link></Heading>
    {courses.slice(0, tasks.length).map((course, i) => {
      const deadline = shiftDay(new Date(), 2 + i * 2)
      deadline.setHours(23, 59)
      const submission = submissions[course.id]
      return <section key={course.id} className="st-panel">
        <div className="st-flex">
          <span className="st-small"><Clock3 size={16} />Hạn nộp {formatSession(deadline)}</span>
          <span className="st-badge">{submission ? 'Đã nộp bản mẫu' : 'Chưa nộp'}</span>
        </div>
        <h2>{course.title}</h2>
        <p>{tasks[i]}</p>
        {active === course.id ?
          <form className="st-stack" onSubmit={event => submit(event, course.id)}>
            <label className="st-label">Nội dung hoặc liên kết bài làm
              <textarea rows={4} name="note" required maxLength={2000} defaultValue={submission?.note} />
            </label>
            <label className="st-label">Đính kèm tệp (tùy chọn)
              <input type="file" name="file" />
            </label>
            <p>Bản mẫu chỉ lưu nội dung và tên tệp trên máy. Tệp sẽ không được tải lên.</p>
            <div className="st-actions">
              <button className="st-btn">Nộp bài mẫu</button>
              <button type="button" className="st-outline" onClick={() => choose('')}>Hủy</button>
            </div>
          </form> : <>
            {submission && <div className="st-callout"><strong>{submission.time} · {submission.file || 'Bài làm trực tiếp'}</strong>
              <p>{submission.note}</p></div>}
            <button className="st-outline" onClick={() => choose(course.id)}>
              <FilePenLine size={17} />{submission ? 'Nộp lại' : 'Làm bài'}
            </button>
          </>}
      </section>
    })}
  </>
}

const questions = [
  { text: 'Hook nào khai báo trạng thái cục bộ cho component?', options: ['useEffect', 'useState', 'useRef'] },
  { text: 'Thuộc tính nào giúp React phân biệt các phần tử trong danh sách?', options: ['key', 'type', 'style'] },
  { text: 'Dữ liệu từ component cha được truyền cho component con qua đâu?', options: ['Router', 'Context menu', 'Props'] },
]

export function Quiz() {
  const [submission, save] = useQuiz()
  const [answers, choose] = useState(questions.map(() => ''))
  const [index, select] = useState(0)
  const [deadline, setDeadline] = useState(0)
  const [now, setNow] = useState(Date.now)
  const start = () => {
    select(0)
    choose(questions.map(() => ''))
    setNow(Date.now())
    setDeadline(Date.now() + 300000)
  }
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000))
  useEffect(() => {
    if (!deadline) return
    if (!remaining) {
      save(answers)
      setDeadline(0)
      return
    }
    const timer = window.setTimeout(() => setNow(Date.now()), 1000)
    return () => clearTimeout(timer)
  }, [answers, deadline, remaining, save])
  const question = questions[index]
  return <>
    <Heading title="Bài kiểm tra" />
    {!deadline ? <section className="st-panel">
      <span className="st-small"><ClipboardCheck size={17} />Trắc nghiệm · 3 câu hỏi · 5 phút</span>
      <h2>Kiến thức cơ bản về React</h2>
      <p>Chọn một đáp án cho mỗi câu. Hết thời gian, bản mẫu lưu các lựa chọn của bạn trên thiết bị này.</p>
      {submission.length > 0 && <>
        <p role="status">Đã nộp bài mẫu. Bài làm đang chờ chấm điểm.</p>
        <div className="st-callout">{submission.map((value, i) =>
          <p key={i}>Câu {i + 1} · {value || 'Chưa trả lời'}</p>)}</div>
      </>}
      <div className="st-actions">
        <button className="st-btn" onClick={start}>{submission.length ? 'Làm lại' : 'Bắt đầu làm bài'}</button>
        <Link className="st-link" to="/student/results">Xem kết quả <ArrowRight size={17} /></Link>
      </div>
    </section> :
      <section className="st-panel">
        <div className="st-flex">
          <strong>Câu {index + 1} / {questions.length}</strong>
          <span className="st-badge" role="timer"><Clock3 size={17} />
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </span>
        </div>
        <h2>{question.text}</h2>
        {question.options.map(option =>
          <label className="st-choice" key={option}>
            <input type="radio" name="answer" checked={answers[index] === option}
              onChange={() => choose(answers.map((answer, i) => i === index ? option : answer))} />
            {option}
          </label>)}
        <div className="st-flex">
          <button className="st-outline" disabled={!index} onClick={() => select(index - 1)}>Câu trước</button>
          {index < questions.length - 1 ?
            <button className="st-btn" onClick={() => select(index + 1)}>Câu tiếp <ArrowRight size={17} /></button> :
            <button className="st-btn" onClick={() => { save(answers); setDeadline(0) }}>Nộp bài mẫu</button>}
        </div>
      </section>}
  </>
}

export function Results() {
  const { courses } = useShop()
  const [progress] = useProgress()
  const [submissions] = useSubmissions()
  const [quiz] = useQuiz()
  return <>
    <Heading title="Kết quả học tập">
      <Link className="st-link" to="/student/certificates">Chứng chỉ <ArrowRight size={17} /></Link>
    </Heading>
    {courses.slice(0, 4).map((course, i) =>
      <section key={course.id} className="st-panel">
        <h2>{course.title}</h2>
        <Progress value={progress[course.id] ?? initialProgress[i]} />
        {i === 3 ? <div className="st-callout">
          <strong>Điểm cuối khóa mẫu · 9/10</strong>
          <p>Nhận xét của giảng viên · Bố cục tốt. Bạn có thể tối ưu thêm phần chuyển màn hình.</p>
        </div> : <p>Bài tập · {submissions[course.id] ? 'Đã nộp, chờ chấm' : 'Chưa nộp'}</p>}
        {i === 0 && <p>Bài kiểm tra · {quiz.length ? 'Đã nộp, chờ chấm' : 'Chưa làm bài'}</p>}
        <Link className="st-link" to={'/student/learn/' + course.id}>Mở khóa học <ArrowRight size={17} /></Link>
      </section>)}
  </>
}
