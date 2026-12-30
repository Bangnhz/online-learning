import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, BookOpen, ChartNoAxesCombined, FileCheck2, GraduationCap, ReceiptText, Star, Users, Wallet, type LucideIcon } from 'lucide-react'
import { money, count } from '../shop'
import { dateLabel, timeLabel, labelFor, type Records, type Row } from './records'
import { Status } from './RecordList'
import type { Role } from './navigation'

type Metric = [string,string,LucideIcon]
type Report = 'revenue'|'students'|'performance'
const colors = ['#6d36df','#28af9c','#ffb751','#a896ef','#e8799a']
const revenue = (rows:Row[])=>rows.reduce((sum,r)=>sum+Number(r.gross)-Number(r.refunded),0)
const paid = (row:Row)=>Number(row.gross)>0 || ['paid','refunded'].includes(row.status)
const studying = (r:Row)=>['active','completed'].includes(r.status)
const distinct = (rows:Row[])=>new Set(rows.map(r=>r.studentId)).size
const ratio = (rows:Row[])=>rows.length?Number((100*rows.filter(r=>r.status==='completed').length/rows.length).toFixed(1)):null
const decimal = (v:number)=>v.toLocaleString('vi-VN',{maximumFractionDigits:2})

function metrics(role:Role,page:string,r:Records):Metric[] {
  const orders = r.orders || []
  const students = r.students || []
  const enrolled = students.filter(studying)
  const reviews = r.reviews || []
  const rating = reviews.length ? decimal(reviews.reduce((s,row)=>s+Number(row.rating),0)/reviews.length)+' / 5' : '—'
  const sales = orders.filter(paid)
  const total = revenue(orders)
  if (page==='revenue') return [
    ['Doanh thu sau hoàn tiền',money(total),Wallet],['Đơn đã thanh toán',count(sales.length),ReceiptText],
    ['Trung bình mỗi đơn',sales.length?money(Math.round(total/sales.length)):'—',ChartNoAxesCombined],
    ['Đã hoàn tiền',money(orders.reduce((sum,row)=>sum+Number(row.refunded),0)),ReceiptText],
  ]
  if (page==='students') return [
    ['Tài khoản học viên',count(r.accounts.length),Users],['Đang học',count(distinct(students.filter(row=>row.status==='active'))),BookOpen],
    ['Đã hoàn thành khóa học',count(distinct(students.filter(row=>row.status==='completed'))),GraduationCap],
    ['Lượt ghi danh hợp lệ',count(enrolled.length),FileCheck2],
  ]
  if (page==='performance') {
    const completion = ratio(enrolled)
    return [
      ['Tỷ lệ hoàn thành',completion===null?'—':decimal(completion)+'%',GraduationCap],
      ['Điểm trung bình',r.outcomes[0].score?decimal(Number(r.outcomes[0].score))+' / 10':'—',FileCheck2],
      ['Chứng chỉ còn hiệu lực',count(Number(r.outcomes[0].certificates)),ReceiptText],['Đánh giá',rating,Star],
    ]
  }
  return role==='admin'?[
    ['Doanh thu sau hoàn tiền',money(total),Wallet],['Tài khoản học viên',count(r.accounts.length),Users],
    ['Khóa học',count(r.courses.length),BookOpen],['Đơn hàng',count(orders.length),ReceiptText],
  ]:[
    ['Doanh thu phân bổ',money(total),Wallet],['Học viên',count(distinct(enrolled)),Users],
    ['Lượt ghi danh hợp lệ',count(enrolled.length),GraduationCap],['Đánh giá',rating,Star],
  ]
}

function Breakdown({ report, rows }: {report:Report,rows:Row[]}) {
  const title = report==='revenue'?'Trạng thái đơn hàng':'Trạng thái ghi danh'
  const counts = new Map<string,number>()
  for (const row of rows) counts.set(row.status,(counts.get(row.status) || 0)+1)
  const slices = [...counts].sort((a,b)=>b[1]-a[1]).map(([status,n])=>({
    label: report!=='revenue' && status==='active'?'Đang học':labelFor(status),n,percent:100*n/rows.length,
  }))
  let start = 0
  const parts = slices.map(({percent},i)=>colors[i]+' '+start+'% '+(start+=percent)+'%')
  return <section className="mg-panel mg-breakdown">
    <h2>{title}</h2>
    {slices.length ? <>
      <div className="mg-donut" aria-hidden="true" style={{background:'conic-gradient('+parts.join(', ')+')'}}>
        <span>{count(rows.length)}<small>{report==='revenue'?'đơn hàng':'ghi danh'}</small></span>
      </div>
      <ul>{slices.map(({label,n,percent},i)=><li key={label}>
        <i style={{background:colors[i]}}/>{label}<strong>{count(n)} · {decimal(percent)}%</strong>
      </li>)}</ul>
    </> : <p className="mg-blank">Chưa có {report==='revenue'?'đơn hàng':'lượt ghi danh'}.</p>}
  </section>
}

function Trend({report,records}:{report:Report,records:Records}) {
  const [months,setMonths] = useState(6)
  const [title,unit] = report==='revenue'?['Doanh thu sau hoàn tiền','đồng']:report==='students'
    ? ['Học viên mới','tài khoản']:['Tỷ lệ hoàn thành theo tháng ghi danh','%']
  const rows = report==='revenue'?records.orders.filter(paid):report==='students'?records.accounts:records.students.filter(studying)
  const now = new Date()
  const data = Array.from({length:months},(_,i)=>{
    const date = new Date(now.getFullYear(),now.getMonth()-months+i+1,1)
    const subset = rows.filter(r=>{
      const when = new Date(report==='revenue'?r.paidAt:r.date)
      return when.getMonth()===date.getMonth() && when.getFullYear()===date.getFullYear()
    })
    const total = report==='revenue'?revenue(subset):report==='students'?subset.length:ratio(subset)
    return {month:'T'+(date.getMonth()+1),total,hasData:subset.length>0}
  })
  return <section className="mg-panel mg-trend">
    <div className="mg-flex">
      <div><h2>{title}</h2><small>Đơn vị tính theo {unit}</small></div>
      <select aria-label="Khoảng thời gian biểu đồ" value={months} onChange={e => setMonths(Number(e.target.value))}>
        <option value={3}>3 tháng</option><option value={6}>6 tháng</option><option value={12}>12 tháng</option>
      </select>
    </div>
    <div className="mg-plot">
      {!data.some(r=>r.hasData) ? <p className="mg-blank">Chưa có dữ liệu trong khoảng thời gian này.</p> : <ResponsiveContainer width="100%" height="100%" minWidth={1}>
        <AreaChart data={data} margin={{ left: 0, top: 12, right: 16, bottom: 0 }}>
          <defs>
            <linearGradient id="mg-value" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c41e9" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#7c41e9" stopOpacity={0.015} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#ebe8f1" strokeDasharray="4 3" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={12} />
          <YAxis width={78} tickFormatter={n=>Intl.NumberFormat("vi-VN",{notation:"compact"}).format(n)} axisLine={false} tickLine={false} tickMargin={8} />
          <Tooltip formatter={n => [Number(n).toLocaleString('vi-VN') + ' ' + unit, title]} />
          <Area type="monotone" dataKey="total" name={title} stroke="#7139df" strokeWidth={3} fill="url(#mg-value)" dot={{ r: 4, fill: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>}
    </div>
    <span className="mg-sr">{data.map(p => p.month + ' ' + (p.total ?? '—') + ' ' + unit).join(', ')}</span>
  </section>
}

export function Dashboard({role,page,records}:{role:Role,page:string,records:Records}) {
  const admin = role==='admin'
  const report:Report = page==='students'||page==='performance'?page:'revenue'
  const classes = !admin && !page
  const progress = report!=='revenue'
  const rows = progress ? records.students : classes ? records.schedule : records.orders
  return <>
    <section className="mg-stats" aria-label="Thống kê">
      {metrics(role,page,records).map(([name,value,Icon])=><article key={name} className="mg-panel">
        <div className="mg-symbol"><Icon size={21}/></div><p>{name}</p><strong>{value}</strong>
      </article>)}
    </section>
    <div className="mg-charts"><Trend report={report} records={records}/>
      <Breakdown report={report} rows={progress?records.students:records.orders}/></div>
    {!admin && <p className="mg-footnote">Doanh thu được phân bổ theo tỷ lệ giá của từng khóa học trong đơn, sau giảm giá và hoàn tiền.</p>}
    <section className="mg-panel mg-recent">
      <div className="mg-flex">
        <h2>{progress?'Tiến độ học viên':classes?'Lịch giảng dạy':'Đơn hàng gần đây'}</h2>
        {!page && <Link to={admin?'/admin/orders':'/instructor/schedule'}>Xem tất cả <ArrowRight size={17}/></Link>}
      </div>
      <div className="mg-scroll" tabIndex={0} role="region" aria-label={classes?'Lịch giảng dạy':progress?'Tiến độ học tập':'Đơn hàng'}>
        <table>
          <thead><tr><th>{classes?'Buổi học':'Học viên'}</th><th>Khóa học</th>
            <th>{progress?'Điểm':'Ngày'}</th><th>{progress?'Tiến độ':classes?'Giờ học':'Giá trị đơn'}</th><th>Trạng thái</th></tr></thead>
          <tbody>{rows.slice(0,page?rows.length:4).map(r=><tr key={r.id}>
            <td>{r.name}</td><td>{r.course||'—'}</td><td>{progress?(r.score?decimal(+r.score)+'/10':'—'):dateLabel(classes?r.startsAt:r.date)}</td>
            <td>{progress?(r.progress?r.progress+'%':'—'):classes?timeLabel(r.startsAt):money(Number(r.price))}</td><td><Status text={r.status}/></td>
          </tr>)}</tbody>
        </table>
      </div>
      {!rows.length && <p className="mg-blank">Chưa có {progress?'lượt ghi danh':classes?'buổi học':'đơn hàng'}.</p>}
    </section>
  </>
}
