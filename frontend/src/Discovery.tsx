import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, Award, BookOpen, Check, ChevronLeft, ChevronRight, CirclePlay,
  Clock3, GraduationCap, Heart, MonitorPlay, SearchX, ShoppingCart, Star, Users,
} from 'lucide-react'
import { useShop, count, matches, money, type Course } from './shop'
import { CourseCard, NotFound } from './Marketplace'
import { Button } from './components/ui/button'
import './discovery.css'

const pageSize = 8
const sorts: Record<string, (a: Course, b: Course) => number> = {
  popular: (a,b) => b.students - a.students,
  rating: (a,b) => b.rating - a.rating || b.reviews - a.reviews,
  low: (a,b) => a.price - b.price,
  high: (a,b) => b.price - a.price,
  sale: (a,b) => a.price / a.originalPrice - b.price / b.originalPrice,
}

function Grid({items}: {items: Course[]}) {
  return <div className="course-grid">{items.map(c => <CourseCard key={c.id} course={c}/>)}</div>
}

export function Catalog() {
  const {courses} = useShop()
  const [params, setParams] = useSearchParams()
  const q = params.get('q')?.trim() || ''
  const category = params.get('category') || ''
  const level = params.get('level') || ''
  const price = params.get('price') || ''
  const deals = params.get('deals') === '1'
  const sort = params.get('sort') || (deals ? 'sale' : '')
  const filters = [
    { key:'category', value:category, label:'Mọi danh mục', choices:[...new Set(courses.map(c=>c.category))] },
    { key:'level', value:level, label:'Mọi trình độ', choices:['Cơ bản','Trung cấp','Nâng cao'] },
    { key:'price', value:price, label:'Mọi mức giá', choices:['Dưới 300.000đ','300.000đ – 500.000đ','Trên 500.000đ'] }
  ]
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(key,value)
    else next.delete(key)
    setParams(next)
  }
  const results = courses.filter(c =>
    matches(c,q) && (!category || category === c.category) && (!level || level === c.level)
    && (!deals || c.price < c.originalPrice)
    && (!price || price === filters[2].choices[c.price < 300000 ? 0 : c.price <= 500000 ? 1 : 2]))
  if (Object.hasOwn(sorts,sort)) results.sort(sorts[sort])
  const pages = Math.ceil(results.length / pageSize)
  const page = Math.max(1,Math.min(pages,Number.parseInt(params.get('page') || '1',10) || 1))
  const go = (value: number) => change('page',String(value))
  const title = q ? 'Kết quả cho “' + q + '”' : deals ? 'Khóa học ưu đãi' : category || 'Tất cả khóa học'
  return <main className="wrap dc-area">
    <nav className="dc-path" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><ChevronRight/>Khóa học</nav>
    <h1>{title}</h1>
    <div className="dc-filters">
      {filters.map(f=><select key={f.key} aria-label={f.label} value={f.value} onChange={e=>change(f.key,e.target.value)}>
        <option value="">{f.label}</option>
        {f.choices.map(v=><option key={v}>{v}</option>)}
      </select>)}
      <select aria-label="Sắp xếp" value={sort} onChange={e=>change('sort',e.target.value)}>
        <option value={deals?'default':''}>Đề xuất</option>
        <option value="popular">Nhiều học viên nhất</option>
        <option value="rating">Đánh giá cao nhất</option>
        <option value="low">Giá từ thấp đến cao</option>
        <option value="high">Giá từ cao đến thấp</option>
        <option value="sale">Giảm giá nhiều nhất</option>
      </select>
    </div>
    <div className="dc-results">
      <strong role="status">{results.length} khóa học</strong>
      {(q || category || level || price || deals || sort) && <Link className="dc-link" to="/courses">Xóa bộ lọc</Link>}
    </div>
    {results.length ? <Grid items={results.slice((page-1)*pageSize,page*pageSize)}/> :
      <section className="dc-empty"><SearchX size={44}/><h2>Chưa tìm thấy khóa học phù hợp</h2>
        <p>Thử tìm bằng tên chủ đề hoặc chọn ít bộ lọc hơn.</p>
        <Button asChild><Link to="/courses">Xem tất cả khóa học</Link></Button>
      </section>}
    {pages>1 && <nav className="dc-pagination" aria-label="Chuyển trang">
      <button aria-label="Trang trước" disabled={page===1} onClick={()=>go(page-1)}><ChevronLeft/></button>
      {Array.from({length:pages},(_,i)=>
        <button key={i} aria-current={page===i+1?'page':undefined} onClick={()=>go(i+1)}>{i+1}</button>)}
      <button aria-label="Trang sau" disabled={page===pages} onClick={()=>go(page+1)}><ChevronRight/></button>
    </nav>}
  </main>
}

function Initials({name}:{name:string}){
  return <span className="dc-initials" aria-hidden="true">{name.split(' ').slice(-2).map(n=>n[0])}</span>
}

function Purchase({course:c}:{course:Course}) {
  const {cart,wishlist,setItem,pending} = useShop()
  const saved = wishlist.includes(c.id)
  return <aside className="dc-buy">
    <Link className="dc-preview" to={'/student/learn/'+c.id}>
      <img src={c.image} alt=""/>
      <span><CirclePlay/>Xem thử bài học</span>
    </Link>
    <div className="dc-buy-body">
      <div className="dc-price"><b>{money(c.price)}</b>
        {c.price<c.originalPrice && <><s>{money(c.originalPrice)}</s>
          <strong>−{Math.round(100*(1-c.price/c.originalPrice))}%</strong></>}</div>
      <div className="dc-buy-row">
        {cart.includes(c.id) ?
          <Button asChild size="lg"><Link to="/cart"><ShoppingCart size={18}/>Xem giỏ hàng</Link></Button> :
          <Button size="lg" disabled={pending.includes('cart:'+c.id)} onClick={()=>setItem('cart',c.id,true)}>
            <ShoppingCart size={18}/>Thêm vào giỏ hàng
          </Button>}
        <Button size="lg" variant="outline" aria-pressed={saved} aria-label={saved?'Bỏ yêu thích':'Thêm vào yêu thích'}
          disabled={pending.includes('wishlist:'+c.id)} onClick={()=>setItem('wishlist',c.id,!saved)}>
          <Heart size={21} fill={saved?'currentColor':'none'}/>
        </Button>
      </div>
      <Button asChild size="lg" variant="outline">
        <Link to={'/checkout?buy='+c.id}>Mua ngay</Link>
      </Button>
      <h3>Khóa học bao gồm</h3>
      <p><MonitorPlay/>{c.hours.toLocaleString('vi-VN')} giờ video</p>
      <p><BookOpen/>{c.lessons} bài giảng và tài liệu</p>
      <p><Clock3/>Học theo lịch của bạn</p>
      <p><Award/>Chứng chỉ hoàn thành khóa học</p>
    </div>
  </aside>
}

export function CourseDetail(){
  const {id} = useParams()
  const {courses} = useShop()
  const c = courses.find(course=>course.id===id)
  if (!c) return <NotFound/>
  const teacher = '/teachers/'+encodeURIComponent(c.instructor)
  const related = courses.filter(item=>item.category===c.category && item.id!==id).slice(0,4)
  const chapters = [
    ['Giới thiệu về '+c.topic,'Mục tiêu và lộ trình học','Chuẩn bị tài liệu và công cụ'],
    ['Kiến thức nền tảng','Các khái niệm quan trọng','Phân tích một ví dụ thực tế'],
    ['Thực hành cùng giảng viên','Hướng dẫn từng bước','Bài tập cá nhân và tự đánh giá'],
    ['Dự án cuối khóa','Hoàn thiện sản phẩm','Ôn tập và kiểm tra kiến thức'],
  ]
  return <main className="wrap dc-area" key={id}>
    <nav className="dc-path" aria-label="Đường dẫn">
      <Link to="/">Trang chủ</Link><ChevronRight/>
      <Link to={'/courses?category='+encodeURIComponent(c.category)}>{c.category}</Link><ChevronRight/>{c.topic}
    </nav>
    <div className="dc-detail">
      <div className="dc-intro">
        <div className="dc-kicker"><GraduationCap size={18}/>{c.level}</div>
        <h1>{c.title}</h1>
        <p>{c.description}</p>
        <div className="dc-rating">
          <span><Star size={17} fill="currentColor"/>{c.rating.toFixed(1)}</span>
          <span>{count(c.reviews)} đánh giá</span>
          <span><Users size={18}/>{count(c.students)} học viên</span>
        </div>
        <p>Giảng viên <Link className="dc-link" to={teacher}>{c.instructor}</Link></p>
      </div>
      <Purchase course={c}/>
      <div className="dc-info">
        <section><h2>Bạn sẽ học được gì?</h2>
          <p><Check/>Nắm vững những khái niệm quan trọng về {c.topic}.</p>
          <p><Check/>Áp dụng kiến thức qua bài tập và dự án thực tế.</p>
          <p><Check/>Đánh giá kết quả và lên kế hoạch rèn luyện sau khóa học.</p>
        </section>
        <section><h2>Nội dung khóa học</h2>
          <p>{chapters.length} chương · {c.lessons} bài giảng · {c.hours.toLocaleString('vi-VN')} giờ học</p>
          <div className="dc-chapters">{chapters.map(([name,first,second],i)=>
            <details key={name} open={i===0}>
              <summary>Chương {i+1}. {name}</summary>
              {i===0 ? <Link className="dc-link" to={'/student/learn/'+id}><CirclePlay/>{first} · Học thử</Link>
                : <p><MonitorPlay/>{first}</p>}
              <p><BookOpen/>{second}</p>
            </details>)}</div>
        </section>
        <section><h2>Yêu cầu khóa học</h2>
          <p>{c.level==='Cơ bản'?'Bạn có thể bắt đầu từ đầu.':'Bạn nên có kiến thức cơ bản về '+c.category.toLowerCase()+'.'} Chuẩn bị thiết bị kết nối internet và thời gian thực hành sau mỗi buổi học.</p>
        </section>
        <section><h2>Giảng viên</h2>
          <Link className="dc-person" to={teacher}><Initials name={c.instructor}/>
            <div><strong>{c.instructor}</strong><p>Giảng viên {c.category.toLowerCase()}</p></div>
            <ArrowRight size={18}/>
          </Link>
        </section>
        <section><h2>Đánh giá của học viên</h2>
          <div className="dc-rating"><span><Star fill="currentColor" size={18}/>{c.rating.toFixed(1)}/5</span> {count(c.reviews)} đánh giá</div>
          <blockquote>“Các ví dụ rất dễ theo dõi. Mình có thể dừng lại thực hành từng bước rồi tiếp tục bài học.”<cite>Minh Anh</cite></blockquote>
        </section>
      </div>
    </div>
    {related.length>0&&<section className="dc-more"><h2>Khóa học cùng chủ đề</h2><Grid items={related}/></section>}
  </main>
}

export function Teacher() {
  const {name} = useParams()
  const {courses} = useShop()
  const list = courses.filter(c=>c.instructor===name)
  if (!name || !list.length) return <NotFound/>
  const total = list.reduce((sum,c)=>sum+c.students,0)
  const reviews = list.reduce((sum,c)=>sum+c.reviews,0)
  return <main className="wrap dc-area">
    <nav className="dc-path" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><ChevronRight/>Giảng viên</nav>
    <section className="dc-profile">
      <Initials name={name}/>
      <div><div className="dc-kicker"><GraduationCap size={18}/>Giảng viên LearnHub</div>
        <h1>{name}</h1>
        <p>Chuyên môn · {list.map(c=>c.topic).filter((topic,i,arr)=>arr.indexOf(topic)===i).join(', ')}</p>
        <div className="dc-rating">
          <span><Users size={18}/>{count(total)} lượt đăng ký</span>
          <span><Star size={18}/>{count(reviews)} đánh giá</span>
        </div>
      </div>
    </section>
    <section className="dc-more"><h2>Khóa học của {name}</h2><Grid items={list}/></section>
  </main>
}
