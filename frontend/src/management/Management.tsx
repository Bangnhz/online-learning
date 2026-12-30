import { useEffect, useState } from 'react'
import { ChevronDown, Plus, ShieldCheck, GraduationCap, CheckCircle2 } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useShop } from '../shop'
import { menus, type Role } from './navigation'
import { specs, type Records, type Save } from './records'
import { changePage, loadPage } from './api'
import { Dashboard } from './Dashboard'
import { CourseBuilder, Profile, Classroom } from './Teaching'
import RecordList from './RecordList'
import './management.css'

export default function Management() {
  const { pathname } = useLocation()
  const [, area, ...segments] = pathname.replace(/\/$/, '').split('/')
  const role: Role = area === 'admin' ? 'admin' : 'instructor'
  return <Workspace key={role} role={role} page={segments.join('/')} />
}

function Workspace({ role, page }: { role: Role, page: string }) {
  const [teacher,setTeacher] = useState('')
  const [version,setVersion] = useState(0)
  const [result,setResult] = useState<{key:string,records:Records,teacher:string|null}>()
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [expanded,setExpanded] = useState(false)
  const key = [page,teacher,version].join(':')
  const active = menus[role].find(([slug]) => page===slug)
  useEffect(()=>setExpanded(false),[page])
  useEffect(()=>{
    if (!active) return
    const controller = new AbortController()
    setError('')
    loadPage(role,page,teacher,controller.signal).then(data=>{
      if (controller.signal.aborted) return
      const selected = data.teacher || ''
      if (selected && !teacher) setTeacher(selected)
      setResult({...data,key:[page,selected,version].join(':')})
    }).catch(err=>{if (!controller.signal.aborted) setError(err.message)})
    return ()=>controller.abort()
  },[role,page,teacher,version,active])
  useEffect(()=>{
    if (!notice) return
    const timer = window.setTimeout(()=>setNotice(''),3000)
    return ()=>window.clearTimeout(timer)
  },[notice])

  if (!active) return <Navigate to={'/'+role} replace/>
  const admin = role==='admin'
  const dashboard = !page || page==='revenue' || (admin && ['students','performance'].includes(page))
  const records = result?.key===key ? result.records : undefined
  const refresh = () => setVersion(n=>n+1)
  const save:Save = async (values,id,remove)=>{
    await changePage(role,page,teacher,values,id,remove)
    setNotice(remove?'Đã xóa bản ghi.':'Đã lưu thay đổi.')
    refresh()
    if (['courses','pricing','categories','topics','profile','users','settings'].includes(page)) {
      void useShop.getState().refreshCatalog()
    }
  }
  const source = page==='pricing'?'courses':page

  return <div className="mg">
    <div className="mg-work">
      <aside className="mg-nav">
        <div className="mg-title">
          {admin ? <ShieldCheck /> : <GraduationCap />}
          {admin ? 'Quản trị viên' : 'Giảng viên'}
          <button className="mg-icon" aria-label="Danh mục quản lý" aria-controls="mg-links" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><ChevronDown /></button>
        </div>
        <nav id="mg-links" className={expanded ? 'open' : ''} aria-label="Khu vực quản lý">
          {menus[role].map(([slug, name, Icon, group]) => <div key={slug}>
            {group && <div className="mg-group">{group}</div>}
            <Link aria-current={page === slug ? 'page' : undefined} to={'/' + role + (slug ? '/' + slug : '')} onClick={() => setExpanded(false)}>
              <Icon size={19} />{name}
            </Link>
          </div>)}
        </nav>
      </aside>
      <main className="mg-main">
        <div className="mg-flex mg-heading">
          <div>
            <h1>{active[1]}</h1>
            {dashboard && <p>Số liệu tổng hợp từ khi bắt đầu ghi nhận</p>}
            {!admin && records?.teachers?.length ? <label className="mg-teacher">Giảng viên
              <select value={teacher} onChange={e=>setTeacher(e.target.value)}>
                {records.teachers.map(r=><option key={r.id} value={r.id}>{r.name} · {r.email}</option>)}
              </select>
            </label> : null}
          </div>
          {!page && <Link className="mg-btn primary" to={admin ? '/admin/notifications' : '/instructor/create'}>
            {admin ? 'Quản lý thông báo' : <><Plus />Tạo khóa học</>}
          </Link>}
        </div>
        {error ? <section className="mg-panel" role="alert">{error}
          <div className="mg-actions"><button className="mg-btn" onClick={()=>{setTeacher('');refresh()}}>Thử lại</button></div>
        </section> : !records ? <p role="status" className="mg-blank">Đang tải dữ liệu…</p>
          : !admin && !result?.teacher ? <section className="mg-panel">
            Chưa có giảng viên đang hoạt động và được duyệt. <Link to="/admin/users">Tạo tài khoản</Link> hoặc <Link to="/admin/instructors">duyệt giảng viên</Link>.
          </section>
          : dashboard ? <Dashboard key={page} role={role} records={records} page={page}/>
          : page==='create' ? <CourseBuilder records={records} save={save}/>
          : page==='meeting' ? <Classroom sessions={records.schedule}/>
          : page==='profile' || page==='settings' ? <Profile records={records} role={role} save={save}/>
          : <RecordList key={key} spec={specs(role,records,false)[page]} editSpec={specs(role,records,true)[page]}
              rows={records[source]} save={save} createCourse={!admin && page==='courses'}/>}
        {notice && <div role="status" className="mg-toast"><CheckCircle2 size={19} />{notice}</div>}
      </main>
    </div>
  </div>
}
