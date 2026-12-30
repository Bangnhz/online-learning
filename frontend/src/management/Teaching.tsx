import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, ExternalLink, Save as SaveIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Fields, formValues, useSubmission } from './RecordList'
import { timestamp, levels, references, status, type Field, type Records, type Row, type Save } from './records'
import type { Role } from './navigation'

export function CourseBuilder({ records, save }: { records:Records, save:Save }) {
  const navigate = useNavigate()
  const [step,setStep] = useState(0)
  const [entry,setEntry] = useState<Record<string,string>>({})
  const { busy,error,run } = useSubmission()
  if (!records.topics.length) return <section className="mg-panel">
    Chưa có chủ đề. Hãy tạo <Link to="/admin/categories">danh mục</Link> và <Link to="/admin/topics">chủ đề</Link> trước.
  </section>
  const stages:[string,Field[]][] = [
    ['Thông tin cơ bản', [
      ['name','Tên khóa học'],['topicId','Danh mục / Chủ đề',references(records.topics,'label')],
      ['level','Trình độ',levels],['description','Mô tả khóa học','optional'],['image','Đường dẫn ảnh bìa'],
    ]],
    ['Giáo trình', [
      ['chapter','Chương đầu tiên'],['lesson','Tên bài học'],
      ['video','Đường dẫn video','optional-text'],['content','Nội dung bài học','optional'],
    ]],
    ['Giá và xuất bản', [
      ['listPrice','Giá niêm yết (đ)','number'],['price','Giá bán (đ)','number'],status('draft','pending'),
    ]],
  ]
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = { ...entry,...formValues(e.currentTarget) }
    if (step < 2) {
      setEntry(data)
      setStep(step+1)
      return
    }
    void run(async ()=>{
      if (Number(data.price) > Number(data.listPrice)) throw new Error('Giá bán không được vượt quá giá niêm yết.')
      await save(data)
      navigate('/instructor/courses')
    })
  }
  return <section className="mg-panel mg-form-panel">
    <ol className="mg-steps">{stages.map(([label],i)=>
      <li key={label} className={i<=step?'active':''} aria-current={i===step?'step':undefined}>
        <span>{i<step?<Check size={17}/>:i+1}</span>{label}
      </li>)}</ol>
    <form key={step} onSubmit={submit}>
      <h2>{stages[step][0]}</h2>
      {step===1 && <p>Thêm bài đầu tiên cho “{entry.name}”. Bạn có thể thêm tài liệu sau khi lưu khóa học.</p>}
      <Fields fields={stages[step][1]} row={entry}/>
      {error && <p role="alert" className="mg-error">{error}</p>}
      <div className="mg-actions">
        {step>0 && <button type="button" className="mg-btn" disabled={busy} onClick={e=>{
          setEntry({ ...entry,...formValues(e.currentTarget.form!) })
          setStep(step-1)
        }}><ArrowLeft/>Quay lại</button>}
        <button type="submit" className="mg-btn primary" disabled={busy}>{step===2?<><SaveIcon/>Lưu khóa học</>:<>Tiếp theo<ArrowRight/></>}</button>
      </div>
    </form>
  </section>
}

export function Profile({ records, role, save }: { records:Records, role:Role, save:Save }) {
  const admin = role==='admin'
  const row = admin ? records.settings[0] : records.profile[0]
  const { busy,error,run } = useSubmission()
  const fields:Field[] = [
    ['name',admin?'Tên nền tảng':'Họ tên'],['title',admin?'Tiêu đề trang':'Chuyên môn',admin?'text':'optional-text'],
    ['email',admin?'Email hỗ trợ':'Email liên hệ',admin?'email':'read'],['description','Giới thiệu','optional'],
  ]
  return <section className="mg-panel mg-form-panel">
    <form onSubmit={e=>{
      e.preventDefault()
      const data = formValues(e.currentTarget)
      void run(()=>save(data,admin?'platform':row.id))
    }}>
      <h2>{admin?'Thông tin chung':'Thông tin cá nhân'}</h2>
      <Fields fields={fields} row={row || {}}/>
      {error && <p role="alert" className="mg-error">{error}</p>}
      <div className="mg-actions"><button type="submit" className="mg-btn primary" disabled={busy}><SaveIcon/>Lưu thay đổi</button></div>
    </form>
  </section>
}

export function Classroom({ sessions }: { sessions:Row[] }) {
  const available = sessions.filter(s=>['scheduled','live'].includes(s.status))
  const [id,setId] = useState(available[0]?.id)
  const current = available.find(s=>s.id===id)
  if (!current) return <section className="mg-panel">Chưa có buổi học được lên lịch. <Link to="/instructor/schedule">Đặt lịch</Link></section>
  return <section className="mg-panel mg-form-panel">
    <label className="mg-field">Chọn buổi học
      <select value={id} onChange={e=>setId(e.target.value)}>
        {available.map(s=><option key={s.id} value={s.id}>{timestamp(s.startsAt)} · {s.name}</option>)}
      </select>
    </label>
    <div className="mg-stage">
      <h2>{current.name}</h2>
      <p>{timestamp(current.startsAt)} – {timestamp(current.endsAt)}</p>
      <div className="mg-actions">
        {/^https?:\/\//i.test(current.link)
          ? <a className="mg-btn primary" href={current.link} target="_blank" rel="noopener noreferrer">Mở phòng học <ExternalLink/></a>
          : <Link className="mg-btn" to="/instructor/schedule">Bổ sung liên kết phòng họp</Link>}
      </div>
    </div>
  </section>
}
