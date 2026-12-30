import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Clock3 } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatSession, type Session } from './liveData'
import { bookingLabels, type Booking } from './state'

export function Heading({ title, children }: { title: string, children?: ReactNode }) {
  return <div className="st-flex st-heading"><h1>{title}</h1>{children}</div>
}

export function Back({ to, children }: { to: string, children: ReactNode }) {
  return <Link className="st-link" to={to}><ArrowLeft size={17} /> {children}</Link>
}

export function Tabs({ tabs, selected, onChange }: {
  tabs: string[], selected: number, onChange: (index: number) => void
}) {
  return <div className="st-tabs">{tabs.map((tab, index) =>
    <button key={tab} aria-pressed={selected === index} onClick={() => onChange(index)}>{tab}</button>
  )}</div>
}

export function Progress({ value }: { value: number }) {
  return <div className="st-progress">
    <progress value={value} max={100} aria-label="Tiến độ học" />
    <span>{value}%</span>
  </div>
}

export function SessionRow({ item, booking }: { item: Session, booking?: Booking }) {
  return <Link className="st-event" to={'/live/' + item.id}>
    <div className="st-date">
      <strong>{item.start.getDate()}</strong>
      Tháng {item.start.getMonth() + 1}
    </div>
    <div className="st-event-text">
      <strong>{item.title}</strong>
      <span className="st-small"><Clock3 size={15} />{formatSession(item.start)} · {item.minutes} phút</span>
    </div>
    {booking && <span className={'st-badge st-' + booking}>{bookingLabels[booking]}</span>}
    <ArrowUpRight size={19} />
  </Link>
}

export function Missing() {
  return <div className="st-stack"><h1>Không tìm thấy nội dung</h1>
    <Back to="/student">Về góc học tập</Back>
  </div>
}
