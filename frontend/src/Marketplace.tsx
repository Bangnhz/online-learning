import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Heart, LayoutGrid, CodeXml, Palette, ChartNoAxesCombined, Megaphone, Languages, BriefcaseBusiness, GraduationCap, Clock3, BookOpen, Video, ChevronLeft, ChevronRight } from 'lucide-react'
import { useShop, money, count, type Course } from './shop'
import { Button } from './components/ui/button'
import {sessions,formatSession} from './student/liveData'

export function NotFound(){
  return <main className="status-view"><h1>Không tìm thấy trang</h1><Button asChild><Link to="/">Về trang chủ</Link></Button></main>
}

export function CourseCard({course:c}:{course:Course}){
  const {wishlist,setItem,pending}=useShop()
  const saved=wishlist.includes(c.id)
  return <article className="course-tile">
    <Link to={'/courses/'+c.id}>
      <div className="tile-art">
        <img src={c.image} alt="" loading="lazy"/>
        {c.badge&&<span className={c.badge==='Mới'?'new':''}>{c.badge}</span>}
      </div>
      <div className="tile-body">
        <h3>{c.title}</h3>
        <p>{c.instructor}</p>
        <div className="tile-score"><strong>{c.rating.toFixed(1)}</strong>{Array.from({length:5},(_,i)=><Star key={i} fill="currentColor" size={15}/>)}<span>({count(c.reviews)})</span></div>
        <p className="tile-meta"><Clock3 size={15}/>{c.hours} giờ <BookOpen size={15}/>{c.lessons} bài giảng</p>
        <div className="tile-price">{money(c.price)} <s>{money(c.originalPrice)}</s></div>
      </div>
    </Link>
    <button className="icon-btn save-btn" aria-label={(saved?'Bỏ yêu thích ':'Yêu thích ')+c.title} aria-pressed={saved} disabled={pending.includes('wishlist:'+c.id)} onClick={()=>setItem('wishlist',c.id,!saved)}><Heart size={18} fill={saved?'currentColor':'none'}/></button>
  </article>
}
const categoryIcons = new Map<string,typeof LayoutGrid>([['Lập trình',CodeXml],['Thiết kế',Palette],['Khoa học dữ liệu',ChartNoAxesCombined],['Marketing',Megaphone],['Kinh doanh',BriefcaseBusiness],['Ngoại ngữ',Languages]])
const slides=[
 ['Học hôm nay,','làm chủ ngày mai','Khám phá hàng trăm khóa học chất lượng từ các chuyên gia và nâng tầm kỹ năng của bạn.','Khám phá khóa học','/courses'],
 ['Kết nối trực tiếp,','học cùng chuyên gia','Chọn lịch phù hợp, gặp gỡ giảng viên và thực hành ngay trong lớp học trực tuyến.','Xem lịch học','/live'],
 ['Chia sẻ kiến thức,','truyền cảm hứng','Đồng hành cùng học viên trên hành trình phát triển kỹ năng qua khóa học của chính bạn.','Bắt đầu giảng dạy','/instructor']
]
function Hero(){
  const [index,setIndex]=useState(0)
  const slide=slides[index]
  return <section className={'hero hero-'+index} aria-label="Giới thiệu LearnHub">
    <div className="hero-copy" aria-live="polite">
      <h1>{slide[0]}<br/>{slide[1]}<span>.</span></h1>
      <p>{slide[2]}</p>
      <Button size="lg" asChild><Link to={slide[4]}>{slide[3]}<ArrowRight size={19}/></Link></Button>
    </div>
    <div className="hero-figure" aria-hidden="true"><div className="hero-sun"/><img src="/images/learner.webp" alt=""/>
      <div className="float-icon cap"><GraduationCap size="66%" strokeWidth={1.8}/></div>
      <div className="float-icon code"><CodeXml size="64%" strokeWidth={2.4}/></div>
      <svg className="doodle" viewBox="0 0 500 360" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 258c-14-28 7-56 30-46s-4 40-17 18 15-64 56-66m-19-14 22 13-16 21" stroke="#252038" strokeWidth="3.2"/>
        <path d="M347 48l8-24m8 35 23-20m-14 34 24-6" stroke="#332146" strokeWidth="4"/>
        <path d="M108 87l8-20 5 20 20 8-20 4-8 22-6-21-19-8zM422 278l4-14 4 14 15 4-15 4-5 14-3-14-15-4z" fill="#fff"/>
      </svg>
    </div>
    <div className="hero-dots">{slides.map((s,i)=><button key={i} aria-label={'Xem banner '+(i+1)} aria-pressed={index===i} onClick={()=>setIndex(i)} />)}</div>
  </section>
}
export function Home(){
 const [active,setActive]=useState('Tất cả')
 const [start,setStart]=useState(0)
 const {courses}=useShop()
 const tabs = ['Tất cả',...new Set(courses.map(c=>c.category))].map(name=>[name,categoryIcons.get(name) || LayoutGrid] as const)
 const filtered=active==='Tất cả'?courses:courses.filter(c=>c.category===active)
 const items=filtered.slice(start,start+4)
 const listUrl='/courses'+(active==='Tất cả'?'':'?category='+encodeURIComponent(active))
 return <main className="wrap lh-home">
    <Hero/>
    <section className="lh-section">
      <div className="home-title"><h2>Khám phá khóa học</h2><Link to={listUrl}>Xem tất cả <ArrowRight size={18}/></Link></div>
      <div className="category-tabs">{tabs.map(([name,Icon])=><button key={name} aria-pressed={active===name} onClick={()=>{setActive(name);setStart(0)}}><Icon size={18}/>{name}</button>)}</div>
      <div className="course-grid">{items.map(c=><CourseCard key={c.id} course={c}/>)}</div>
      {!items.length && <p>Chưa có khóa học đã xuất bản.</p>}
      {filtered.length>4&&<div className="course-pager"><button className="icon-btn" aria-label="Khóa học trước" disabled={!start} onClick={()=>setStart(start-4)}><ChevronLeft/></button><span>{Math.floor(start/4)+1} / {Math.ceil(filtered.length/4)}</span><button className="icon-btn" aria-label="Khóa học tiếp theo" disabled={start+4>=filtered.length} onClick={()=>setStart(start+4)}><ChevronRight/></button></div>}
    </section>
    <section className="lh-section"><div className="home-title"><h2>Lớp trực tuyến sắp diễn ra</h2><Link to="/live">Xem lịch <ArrowRight size={18}/></Link></div>
    <div className="live-preview">{sessions.slice(0,3).map(s=><Link key={s.id} to={'/live/'+s.id}><span><Video size={18}/>{formatSession(s.start)}</span><h3>{s.title}</h3><p>{courses.find(c=>c.id===s.courseId)?.instructor} · {s.minutes} phút</p></Link>)}</div></section>
    <section className="lh-section"><div className="home-title"><h2>Khóa học bán chạy</h2><Link to="/courses?sort=popular">Xem tất cả <ArrowRight size={18}/></Link></div>
    <div className="course-grid">{courses.filter(c=>c.badge==='Bán chạy').sort((a,b)=>b.students-a.students).slice(0,4).map(c=><CourseCard key={c.id} course={c}/>)}</div></section>
    <section className="lh-section"><div className="home-title"><h2>Giảng viên nổi bật</h2></div>
    <div className="course-grid">{[...new Set(courses.map(c=>c.instructor))].slice(0,4).map(name=><Link className="tutor-preview" key={name} to={'/teachers/'+name}><span>{name.split(' ').slice(-2).map(n=>n[0])}</span><h3>{name}</h3><p>{courses.find(c=>c.instructor===name)?.category}</p></Link>)}</div></section>
    <section className="lh-section"><div className="home-title"><h2>Học viên nói gì về LearnHub?</h2></div><div className="live-preview reviews">{[['Hà My','Mình đã tự làm được trang portfolio đầu tiên sau khi học React.'],['Minh Tuấn','Những buổi học trực tuyến giúp mình gỡ được các lỗi khó trong bài tập.'],['Thu Trang','Từ bản phác thảo trên giấy, mình đã dựng được một prototype hoàn chỉnh với Figma.']].map(([name,review])=><div key={name}><span>★★★★★</span><p>“{review}”</p><b>{name}</b></div>)}</div></section>
    <section className="teach-preview"><h2>Trở thành giảng viên LearnHub</h2><Button asChild size="lg"><Link to="/instructor">Bắt đầu giảng dạy <ArrowRight size={18}/></Link></Button></section>
 </main>
}
