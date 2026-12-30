import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/be-vietnam-pro/800.css'
import '@fontsource/source-serif-4/700.css'
import './site.css'
import { createRoot } from 'react-dom/client'
import { Suspense, lazy, useEffect, useState, useRef } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, Menu, Search, ShoppingCart, TicketPercent, X, Video, LogOut, UserRound, BookOpen, GraduationCap, LayoutDashboard, Heart, ReceiptText, LoaderCircle } from 'lucide-react'
import { matches, useShop } from './shop'
import { Button } from './components/ui/button'
import { Home, NotFound } from './Marketplace'
import { Catalog, CourseDetail, Teacher } from './Discovery'
import { Auth, Basket, Checkout, Payment, Orders } from './Commerce'

const Management = lazy(()=>import('./management/Management'))
const Student = lazy(()=>import('./student/Student'))
const roles={guest:'Khách',student:'Học viên',instructor:'Giảng viên',admin:'Quản trị viên'}
const icons={guest: UserRound,student:BookOpen,instructor:GraduationCap,admin:LayoutDashboard}

export function Logo(){
  return <Link className="brand" to="/"><img src="/learnhub.svg" alt=""/><span>Learn<span>Hub</span></span></Link>
}
export function RoleLinks(){
  const {switchRole}=useShop()
  return <>{(['student','instructor','admin'] as const).map(r=>{
    const Icon=icons[r]
    return <Link key={r} to={'/'+r} onClick={()=>switchRole(r)}><Icon size={18}/>{roles[r]}</Link>
  })}</>
}
function Header(){
  const {courses,cart,role,switchRole} = useShop()
  const categories = [...new Set(courses.map(c=>c.category))]
  const {pathname, search}=useLocation()
  const [promo,setPromo]=useState(sessionStorage.getItem('lh-hide-promo')!=='1')
  const [query,setQuery]=useState('')
  const [panel,setPanel]=useState('')
  const nav=useNavigate()
  const header=useRef<HTMLElement>(null)
  useEffect(()=>{
    setPanel('')
    setQuery(pathname==='/courses'?new URLSearchParams(search).get('q')||'':'')
    window.scrollTo(0,0)
  },[pathname,search])
  useEffect(()=>{
    const outside=(e:Event)=>{if(!header.current?.contains(e.target as Node))setPanel('')}
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setPanel('')}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',close)
    return ()=>{ document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',close)}
  },[])
  const toggle=(key:string)=>setPanel(panel===key?'':key)
  const suggestions=courses.filter(c=>matches(c,query)).slice(0,4)
  const links=<><Link to="/live"><Video size={19}/>Lớp trực tuyến</Link><Link to="/instructor" onClick={()=>switchRole('instructor')}>Giảng dạy</Link></>
  const account=<>
    {role!=='guest'&&<Link to={'/'+role}>Trang của tôi</Link>}
    <Link to="/wishlist"><Heart size={18}/>Yêu thích</Link>
    <Link to="/orders"><ReceiptText size={18}/>Đơn hàng</Link>
    <span className="nav-label">Xem thử vai trò</span><RoleLinks/>
    {role!=='guest'&&<Link to="/" onClick={()=>switchRole('guest')}><LogOut size={18}/>Thoát xem thử</Link>}
  </>
  return <header ref={header} className="site-header" onClick={e=>{if((e.target as Element).closest('a'))setPanel('')}}>
    {promo&&pathname==='/'&&<div className="promo"><TicketPercent size={19}/><span><strong>Ưu đãi hôm nay!</strong> Giảm đến <b>70%</b> <span className="promo-extra">cho các khóa học nổi bật.</span></span><Link to="/courses?deals=1">Xem ngay</Link>
    <button className="icon-btn" aria-label="Đóng ưu đãi" onClick={()=>{setPromo(false);sessionStorage.setItem('lh-hide-promo','1')}}><X size={18}/></button></div>}
    <div className="nav-inner">
      <button className="icon-btn mobile-nav" aria-label="Mở menu" aria-expanded={panel==='mobile'} onClick={()=>toggle('mobile')}><Menu/></button>
      <Logo/>
      <div className="nav-pop nav-categories"><button className="nav-trigger" aria-expanded={panel==='categories'} onClick={()=>toggle('categories')}>Danh mục<ChevronDown size={16}/></button>
        {panel==='categories'&&<div className="lh-pop"><Link to="/courses">Tất cả khóa học<ArrowRight size={16}/></Link>{categories.map(c=><Link key={c} to={'/courses?category='+encodeURIComponent(c)}>{c}</Link>)}<hr/>{account}</div>}
      </div>
      <form className="search-form" role="search" onSubmit={e=>{e.preventDefault();setPanel('');nav('/courses'+(query.trim()?'?q='+encodeURIComponent(query.trim()):''))}}>
        <button className="icon-btn" aria-label="Tìm kiếm"><Search size={20}/></button>
        <input aria-label="Tìm khóa học" onFocus={()=>setPanel('search')} placeholder="Tìm kiếm khóa học, kỹ năng, giảng viên..." value={query} onChange={e=>{setQuery(e.target.value);setPanel('search')}}/>
        {query&&<button type="button" className="icon-btn" aria-label="Xóa tìm kiếm" onClick={()=>setQuery('')}><X size={17}/></button>}
        {panel==='search'&&query.trim()&&<div className="lh-pop search-suggest">{suggestions.map(c=><Link key={c.id} to={'/courses/'+c.id}><img src={c.image} alt=""/>{c.title}</Link>)}<button>Tìm “{query}”<ArrowRight size={16}/></button></div>}
      </form>
      <nav className="main-links">{links}</nav>
      <Link className="icon-btn cart-nav" aria-label={'Giỏ hàng, '+cart.length+' khóa học'} to="/cart"><ShoppingCart size={23}/>{cart.length>0&&<span>{cart.length}</span>}</Link>
      {role==='guest'?<div className="nav-auth"><Button asChild variant="outline"><Link to="/login">Đăng nhập</Link></Button><Button asChild><Link to="/register">Đăng ký</Link></Button></div>
        : <div className="nav-pop"><button className="nav-trigger" aria-expanded={panel==='account'} onClick={()=>toggle('account')}><span className="avatar-nav"><UserRound size={19}/></span><span className="account-name">{roles[role]}</span><ChevronDown size={16}/></button>{panel==='account'&&<div className="lh-pop right">{account}</div>}</div>}
      {panel==='mobile'&&<div className="lh-pop mobile-pop"><Link to="/courses">Tất cả khóa học</Link>{links}<Link to="/cart">Giỏ hàng ({cart.length})</Link>{role==='guest'&&<Link to="/login">Đăng nhập</Link>}{account}</div>}
    </div>
  </header>
}
function Footer(){
  return <footer className="lh-footer"><div className="wrap"><div><Logo/><p>Học hôm nay, làm chủ ngày mai.</p></div>
    <div><b>Khám phá</b><Link to="/courses">Tất cả khóa học</Link><Link to="/live">Lớp trực tuyến</Link><Link to="/wishlist">Khóa học yêu thích</Link></div>
    <div><b>Tài khoản</b><Link to="/login">Đăng nhập</Link><Link to="/register">Đăng ký</Link><Link to="/orders">Lịch sử đơn hàng</Link></div>
    <div><b>Xem thử vai trò</b><RoleLinks/></div>
  </div></footer>
}
function Loading(){
  return <div className="status-view" role="status"><LoaderCircle className="lh-spin" size={32}/>Đang tải LearnHub…</div>
}
function App(){
  const {role,switchRole,loading,error,load,message}=useShop()
  const {pathname}=useLocation()
  const area=pathname.split('/')[1]
  const consoleArea=['admin','instructor','student'].includes(area)
  useEffect(()=>{void load()},[load])
  useEffect(()=>{
    if((area==='admin'||area==='instructor'||area==='student')&&area!==role) switchRole(area)
  },[area,role,switchRole])
  const managing = area==='admin' || area==='instructor'
  if(loading && !managing)return <Loading/>
  if(error && !managing)return <div className="status-view"><Logo/><h2>Chưa kết nối được dữ liệu</h2><p>Hãy kiểm tra máy chủ LearnHub rồi tải lại.</p><Button onClick={load}>Thử lại</Button></div>
  return <>
    <a className="skip-link" href="#content">Đến nội dung chính</a><Header/>
    <div id="content"><Suspense fallback={<Loading/>}><Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/courses" element={<Catalog/>}/>
      <Route path="/courses/:id" element={<CourseDetail/>}/>
      <Route path="/teachers/:name" element={<Teacher/>}/>
      {['login','register','forgot-password'].map(p=><Route key={p} path={'/'+p} element={<Auth key={p} page={p}/>}/>)}
      <Route path="/cart" element={<Basket/>}/>
      <Route path="/wishlist" element={<Basket saved/>}/>
      <Route path="/checkout" element={<Checkout/>}/>
      <Route path="/payment" element={<Payment/>}/>
      <Route path="/orders" element={<Orders/>}/>
      {['student/*','live','live/:id'].map(p=><Route key={p} path={'/'+p} element={<Student/>}/>)}
      {['admin','instructor'].map(p=><Route key={p} path={'/'+p+'/*'} element={<Management key={p}/>}/>)}
      <Route path="*" element={<NotFound/>}/>
    </Routes></Suspense></div>
    {!consoleArea&&<Footer/>}
    <div role="status" aria-live="polite" className={message?'lh-notice':''}>{message}</div>
  </>
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
