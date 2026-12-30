import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { money } from '../shop'
import { dateLabel, timestamp, unique, labelFor, options, type Row, type Field, type ListSpec, type Save } from './records'

const labels: Record<string,string> = {
  id:'Mã', enrolled:'Sĩ số', students:'Học viên', count:'Khóa học', topics:'Chủ đề',
  price:'Giá bán', score:'Điểm', rating:'Đánh giá', name:'Tên khóa học', status:'Trạng thái',
  position:'Thứ tự', category:'Danh mục', date:'Ngày tạo', questions:'Câu hỏi', choices:'Lựa chọn', quiz:'Đề kiểm tra',
}

export function Status({ text }: { text:string }) {
  const tone = ['locked','failed','revoked','rejected','cancelled','expired'].includes(text) ? 'red'
    : ['waiting','scheduled','pending','unread','ungraded'].includes(text) ? 'amber'
    : ['draft','hidden','disabled','ended','closed','refunded'].includes(text) ? 'gray' : 'green'
  return <span className={'mg-status ' + tone}>{labelFor(text)}</span>
}

function value(row:Row, col:string) {
  if (col === 'enrolled') return row.enrolled + ' / ' + row.seats
  if (!row[col]) return '—'
  switch (col) {
    case 'date': return dateLabel(row.date)
    case 'startsAt': case 'endsAt': case 'deadline': case 'paidAt': return timestamp(row[col])
    case 'price': case 'listPrice': return money(Number(row[col]))
    case 'rating': return row.rating + ' / 5'
    case 'progress': case 'discount': return row[col] + '%'
    case 'status': case 'correct': return labelFor(row[col])
    case 'role': return row.role.split(',').map(labelFor).join(', ')
    default: return row[col]
  }
}

function localInput(iso:string) {
  if (!iso) return ''
  const date = new Date(iso)
  return new Date(date.valueOf()-date.getTimezoneOffset()*60000).toISOString().slice(0,19)
}

export function Fields({ fields, row }: { fields:Field[], row:Partial<Row> }) {
  return <>{fields.map(([key,label,type='text',max]) => {
    const current = row[key] ?? ''
    if (type === 'read') return <div key={key} className="mg-read"><strong>{label}</strong><span>{value(row as Row,key)}</span></div>
    if (type === 'roles') return <fieldset className="mg-roles" key={key}><legend>{label}</legend>
      {options('student','instructor','admin').map(o => <label key={o.value}>
        <input type="checkbox" name="role" value={o.value} defaultChecked={(current || 'student').split(',').includes(o.value)} />{o.label}
      </label>)}
    </fieldset>
    const optional = !Array.isArray(type) && type.startsWith('optional')
    const inputType = type === 'optional-date' ? 'datetime-local' : type === 'optional-number' ? 'number'
      : type === 'optional-text' ? 'text' : type
    return <label className="mg-field" key={key}>{label}
      {Array.isArray(inputType)
        ? <select name={key} required defaultValue={current || inputType[0]?.value}>
          {current && !inputType.some(o=>o.value===current) && <option value={current}>{labelFor(current)}</option>}
          {inputType.map(o=><option value={o.value} key={o.value}>{o.label}</option>)}
        </select>
        : inputType === 'textarea' || inputType === 'optional'
          ? <textarea name={key} rows={3} required={!optional} defaultValue={current}/>
          : <input type={inputType} name={key} required={!optional} defaultValue={inputType==='datetime-local'?localInput(current):current}
            min={inputType==='number'?['minutes','seats','position','discount'].includes(key)?1:0:undefined} max={max}
            step={inputType==='number'||inputType==='datetime-local'?key==='score'?0.001:1:undefined}/>}
    </label>
  })}</>
}

export function formValues(form:HTMLFormElement) {
  const data = new FormData(form)
  const values:Record<string,string> = {}
  data.forEach((v,key) => {
    const raw = String(v).trim()
    values[key] = raw && ['startsAt','endsAt','deadline'].includes(key) ? new Date(raw).toISOString() : raw
  })
  if (form.elements.namedItem('role')) values.role = data.getAll('role').join(',')
  if (values.courseId === 'none') values.courseId = ''
  return values
}

export function useSubmission() {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function run(action:()=>Promise<void>) {
    if (busy) return
    setError('')
    setBusy(true)
    try { await action() }
    catch (err) { setError(err instanceof Error ? err.message : 'Không thể lưu thay đổi.') }
    finally { setBusy(false) }
  }
  return { busy, error, run }
}

function RecordForm({ spec, row, close, save }: {spec:ListSpec, row:Row|null, close:()=>void, save:Save}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [confirm,setConfirm] = useState(false)
  const { busy,error,run } = useSubmission()
  useEffect(()=>{
    const node = dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (spec.readOnly || confirm) return
    const data = formValues(e.currentTarget)
    void run(()=>save(data,row?.id))
  }
  return <dialog className="mg-dialog" aria-labelledby="mg-editor" ref={dialog} onCancel={e=>busy?e.preventDefault():close()}>
    <form onSubmit={submit}>
      <div className="mg-flex"><h2 id="mg-editor">{confirm?'Xóa mục này?':row?spec.title:spec.create}</h2>
        <button type="button" className="mg-icon" aria-label="Đóng" disabled={busy} onClick={close}><X/></button>
      </div>
      {confirm && row ? <>
        <p>“{row.name || row.id}” sẽ bị xóa khỏi cơ sở dữ liệu. Thao tác này có thể xóa cả nội dung con và không thể hoàn tác.</p>
        <div className="mg-actions">
          <button type="button" className="mg-btn" disabled={busy} onClick={()=>setConfirm(false)}>Hủy</button>
          <button type="button" className="mg-btn danger" disabled={busy} onClick={()=>run(()=>save({},row.id,true))}>Xác nhận xóa</button>
        </div>
      </> : <>
        <Fields fields={spec.fields} row={row || {}}/>
        <div className="mg-actions">
          {row && spec.allowRemove && <button type="button" className="mg-icon remove" disabled={busy} aria-label="Xóa" onClick={()=>setConfirm(true)}><Trash2/></button>}
          <button type="button" className="mg-btn" disabled={busy} onClick={close}>{spec.readOnly?'Đóng':'Hủy'}</button>
          {!spec.readOnly && <button type="submit" disabled={busy} className="mg-btn primary">{busy?'Đang lưu…':'Lưu thay đổi'}</button>}
        </div>
      </>}
      {error && <p role="alert" className="mg-error">{error}</p>}
    </form>
  </dialog>
}

type Props = { spec: ListSpec, editSpec:ListSpec, rows: Row[], save:Save, createCourse?:boolean }
const simplify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')

export default function RecordList({ spec, editSpec, rows, save, createCourse }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(0)
  const [editor, setEditor] = useState<Row | null>()
  const key = spec.columns.includes('status') ? 'status' : spec.columns.includes('course') ? 'course' : ''
  const options = key ? unique(rows.map(r => r[key])) : []
  const filtered = rows.filter(row => (!filter || row[key] === filter)
    && spec.columns.some(col => simplify(value(row, col)).includes(simplify(query.trim()))))
  const start = page * 8
  const heading = (col: string) => editSpec.fields.find(f => f[0] === col)?.[1] ?? labels[col]
  const commit:Save = async (data,id,remove) => {
    await save(data,id,remove)
    setEditor(undefined)
    setPage(0)
    setFilter('')
    setQuery('')

  }
  return <section className="mg-panel mg-list">
    <div className="mg-toolbar">
      <label className="mg-search">
        <Search size={18} />
        <input type="search" aria-label="Tìm kiếm trong danh sách" placeholder="Tìm kiếm..." value={query} onChange={e => {setPage(0); setQuery(e.target.value)}} />
      </label>
      {options.length > 0 && <select value={filter} aria-label="Lọc danh sách" onChange={e => {setPage(0); setFilter(e.target.value)}}>
        <option value="">Tất cả {key === 'course' ? 'khóa học' : 'trạng thái'}</option>
        {options.map(v => <option key={v} value={v}>{key==='status'?labelFor(v):v}</option>)}
      </select>}
      {spec.create && spec.blocked && <small>{spec.blocked}</small>}
      {spec.create && <button disabled={!!spec.blocked} className="mg-btn primary" onClick={() => setEditor(null)}><Plus />{spec.create}</button>}
      {createCourse && <Link className="mg-btn primary" to="/instructor/create"><Plus />Tạo khóa học</Link>}
    </div>
    <div className="mg-scroll" role="region" aria-label={spec.title} tabIndex={0}>
      <table>
        <thead><tr>{spec.columns.map(col => <th key={col}>{heading(col)}</th>)}<th>Chi tiết</th></tr></thead>
        <tbody>{filtered.slice(start, start + 8).map(row => <tr key={row.id}>
          {spec.columns.map(col => <td key={col} data-label={heading(col)}>
            {col === 'status' ? <Status text={row.status} /> :
              col === 'name' && row.image ? <span className="mg-thumbnail"><img src={row.image} width="64" height="40" alt="" loading="lazy" />{row.name}</span> :
                col === 'progress' && row.progress ? <><progress value={row.progress} max={100} aria-label={'Tiến độ ' + row.name} /> {value(row, col)}</> : value(row, col)}
          </td>)}
          <td><button className="mg-icon" aria-label={(spec.readOnly ? 'Xem ' : 'Chỉnh sửa ') + (row.name || row.id)} onClick={() => setEditor(row)}>{spec.readOnly ? <Eye /> : <Pencil />}</button></td>
        </tr>)}</tbody>
      </table>
    </div>
    {!filtered.length && <p className="mg-blank">{rows.length ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có dữ liệu.'}</p>}
    <div className="mg-pages">
      <span>{filtered.length ? start + 1 : 0}–{Math.min(filtered.length, start + 8)} trong {filtered.length} kết quả</span>
      <button className="mg-icon" disabled={!page} aria-label="Trang trước" onClick={() => setPage(page - 1)}><ChevronLeft /></button>
      <button className="mg-icon" disabled={start + 8 >= filtered.length} aria-label="Trang sau" onClick={() => setPage(page + 1)}><ChevronRight /></button>
    </div>
    {editor !== undefined && <RecordForm spec={editor ? editSpec : spec} row={editor} close={() => setEditor(undefined)} save={commit} />}
  </section>
}
