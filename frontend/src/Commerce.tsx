import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, CircleAlert, Clock3, CreditCard,
  GraduationCap, Heart, Hourglass, LayoutDashboard, MailCheck, Receipt, ShoppingCart, TicketPercent, Trash2, Wallet } from 'lucide-react'
import { useShop, money, type Course } from './shop'
import { Button } from './components/ui/button'
import './commerce.css'

const roles = [['student', 'Học viên', BookOpen], ['instructor', 'Giảng viên', GraduationCap], ['admin', 'Quản trị viên', LayoutDashboard]] as const
type Fields = { name: string, email: string, password: string }

export function Auth({ page }: { page: string }) {
  const nav = useNavigate()
  const { switchRole } = useShop()
  const signup = page === 'register'
  const forgot = page === 'forgot-password'
  const [sent, setSent] = useState(false)
  const { register, reset, handleSubmit, formState: { errors } } = useForm<Fields>()
  function submit() {
    reset()
    if (forgot) return setSent(true)
    switchRole('student')
    nav('/student')
  }
  return <main className="cx cx-auth wrap">
    <div className="cx-art"><h2>Học hôm nay,<br/>làm chủ ngày mai.</h2><img src="/images/learner.webp" alt=""/></div>
    <section className="cx-login">
      {sent ? <>
        <MailCheck size={40} color="#6d28d9"/><h1>Kiểm tra email</h1>
        <p>Đây là màn hình xác nhận mẫu. Hệ thống chưa gửi email khôi phục.</p>
        <Button asChild><Link to="/login">Quay lại đăng nhập</Link></Button>
      </> : <>
        <h1>{signup ? 'Tạo tài khoản' : forgot ? 'Quên mật khẩu?' : 'Đăng nhập'}</h1>
        <p>{forgot ? 'Nhập email để xem thử bước khôi phục tài khoản.' : 'Hãy dùng dữ liệu mẫu. LearnHub không lưu mật khẩu.'}</p>
        <form onSubmit={handleSubmit(submit)} noValidate autoComplete="off">
          {signup && <label>Họ và tên<input placeholder="Nguyễn Minh Anh" {...register('name', {validate: value=>!!value.trim() || 'Vui lòng nhập họ tên.'})} />
          {errors.name && <small role="alert">{errors.name.message}</small>}</label>}
          <label>Email<input type="email" placeholder="student@example.test" {...register('email', {required:'Vui lòng nhập email.',pattern:{value:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,message:'Địa chỉ email không hợp lệ.'}})}/>
          {errors.email && <small role="alert">{errors.email.message}</small>}</label>
          {!forgot && <label>Mật khẩu<input type="password" placeholder="Tối thiểu 8 ký tự" autoComplete="new-password" {...register('password', {required:'Vui lòng nhập mật khẩu.',minLength:{value:8,message:'Nhập tối thiểu 8 ký tự.'}})}/>
          {errors.password && <small role="alert">{errors.password.message}</small>}</label>}
          {!signup && !forgot && <Link className="cx-link" to="/forgot-password">Quên mật khẩu?</Link>}
          <Button type="submit" size="lg">{forgot?'Xem trước yêu cầu':signup?'Đăng ký dùng thử':'Đăng nhập thử'}<ArrowRight size={18}/></Button>
        </form>
        <p>{forgot?'':signup?'Đã có tài khoản? ':'Chưa có tài khoản? '}<Link className="cx-link" to={signup||forgot?'/login':'/register'}>{signup||forgot?'Đăng nhập':'Đăng ký'}</Link></p>
        {!forgot && <><div className="cx-line">Xem thử theo vai trò</div>
        <div className="cx-roles">{roles.map(([role, label, Icon])=><Link key={role} to={'/'+role} onClick={()=>switchRole(role)}><Icon size={22}/>{label}</Link>)}</div></>}
      </>}
    </section>
  </main>
}

function Items({ ids, action }: { ids: string[], action?: 'cart'|'wishlist' }) {
  const { courses, setItem, pending, wishlist, cart } = useShop()
  return <div className="cx-items">{ids.map(id => {
    const c = courses.find(c=>c.id===id)
    if (!c) return null
    const liked = wishlist.includes(id)
    const added = cart.includes(id)
    return <article key={id}>
      <Link to={'/courses/'+id}><img src={c.image} alt=""/></Link>
      <div><Link to={'/courses/'+id}><h3>{c.title}</h3></Link><p>{c.instructor} · {c.hours.toLocaleString('vi-VN')} giờ</p>
      {action && <div className="cx-tools">
        {action==='cart' ?
          <button disabled={pending.includes('wishlist:'+id)} onClick={()=>setItem('wishlist',id,!liked)}><Heart size={16} fill={liked?'currentColor':'none'}/>{liked?'Bỏ yêu thích':'Lưu yêu thích'}</button>
          : added?<Link to="/cart">Xem giỏ hàng <ArrowRight size={16}/></Link>:<button disabled={pending.includes('cart:'+id)} onClick={()=>setItem('cart',id,true)}><ShoppingCart size={16}/>Thêm vào giỏ</button>}
        <button disabled={pending.includes(action+':'+id)} aria-label={'Xóa '+c.title} onClick={()=>setItem(action,id,false)}><Trash2 size={16}/>Xóa</button>
      </div>}
      </div>
      <strong>{money(c.price)}<s>{money(c.originalPrice)}</s></strong>
    </article>
  })}</div>
}

function totals(items: Course[], discount: boolean) {
  const original = items.reduce((sum,c)=>sum+c.originalPrice,0)
  const sub = items.reduce((sum,c)=>sum+c.price,0)
  const coupon = discount ? Math.round(sub/10) : 0
  return { original, sale:original-sub, coupon, total:sub-coupon }
}

function Summary({ items, discount, children }: { items: Course[], discount:boolean, children: ReactNode }) {
  const { original,sale,coupon,total } = totals(items,discount)
  return <aside className="cx-panel cx-summary">
    <h2>Chi tiết đơn hàng</h2>
    <div><span>Giá gốc ({items.length} khóa học)</span>{money(original)}</div>
    <div><span>Ưu đãi khóa học</span>−{money(sale)}</div>
    {coupon>0&&<div><span>Mã LEARN10</span>−{money(coupon)}</div>}
    <div className="cx-total">Tổng cộng <strong>{money(total)}</strong></div>{children}
  </aside>
}

function Empty({ saved=false }: { saved?:boolean }) {
  const Icon=saved?Heart:ShoppingCart
  return <div className="cx-center cx-panel"><Icon size={40}/><h2>{saved?'Bạn chưa lưu khóa học nào':'Giỏ hàng của bạn đang trống'}</h2>
    <p>{saved?'Chọn biểu tượng trái tim trên khóa học để xem lại tại đây.':'Chọn khóa học phù hợp để bắt đầu hành trình mới.'}</p>
    <Button asChild><Link to="/courses">Khám phá khóa học <ArrowRight size={17}/></Link></Button>
  </div>
}

export function Basket({ saved=false }: { saved?:boolean }) {
  const { cart, wishlist, courses }=useShop()
  const ids=saved?wishlist:cart
  const items=courses.filter(c=>ids.includes(c.id))
  const [code, setCode] = useState('')
  const [discount, apply] = useState(false)
  const [invalid, setInvalid] = useState(false)
  return <main className="cx cx-page wrap">
    <div className="cx-heading"><h1>{saved?'Khóa học yêu thích':'Giỏ hàng'} ({items.length})</h1>
      <Link className="cx-link" to={saved?'/cart':'/wishlist'}>{saved?'Giỏ hàng':'Yêu thích'} <ChevronRight size={16}/></Link></div>
    {!items.length ? <Empty saved={saved}/> :
    <div className={saved?'':'cx-split'}>
      <div className="cx-panel"><Items ids={ids} action={saved?'wishlist':'cart'}/><Link className="cx-link cx-back" to="/courses"><ArrowLeft size={16}/>Tiếp tục khám phá</Link></div>
      {!saved && <Summary items={items} discount={discount}>
        <Button asChild size="lg"><Link to={discount?'/checkout?coupon=LEARN10':'/checkout'}>Thanh toán <ArrowRight size={18}/></Link></Button>
        {discount?<button className="cx-link" onClick={()=>{apply(false);setCode('')}}>Bỏ mã LEARN10</button>:
        <form className="cx-code" onSubmit={e=>{
          e.preventDefault()
          const ok=code.trim().toUpperCase()==='LEARN10'
          apply(ok)
          setInvalid(!ok)
        }}>
          <label htmlFor="cx-coupon"><TicketPercent size={18}/> Mã giảm giá</label>
          <input id="cx-coupon" value={code} placeholder="Thử LEARN10" onChange={e=>{setCode(e.target.value);setInvalid(false)}}/>
          <Button variant="outline" type="submit">Áp dụng</Button>
          {invalid&&<small role="alert">Mã chưa đúng. Dùng LEARN10 để thử giảm 10%.</small>}
        </form>}
      </Summary>}
    </div>}
  </main>
}

const methods = [['VNPay','Quét mã QR qua ứng dụng ngân hàng', CreditCard],['MoMo','Thanh toán qua ví điện tử',Wallet]] as const
const states = {
  pending: ['Đang xử lý thanh toán','Giao dịch đang chờ xác nhận. Vui lòng không thanh toán lại.',Clock3],
  success: ['Thanh toán thành công','Đã nhận thanh toán. Khóa học sẽ được cấp quyền sau bước xác nhận.',CheckCircle2],
  activating: ['Đang cấp quyền học','Thanh toán đã được xác nhận. Quyền truy cập đang được thiết lập.',Hourglass],
  activated: ['Khóa học đã sẵn sàng','Bạn có thể bắt đầu học ngay bây giờ.',CheckCircle2],
  failed: ['Thanh toán thất bại','Giao dịch chưa hoàn tất. Bạn có thể chọn lại phương thức thanh toán.',CircleAlert]
} as const
type Status = keyof typeof states
type Order = {id:string, date:string, ids:string[], amount:number, status:Status, method:string}
const orderKey='lh.demo.orders'
const example:Order={id:'LH1001',date:'15/10/2026',ids:['react'],amount:499000,status:'activated',method:'VNPay'}
function readOrders():Order[] {
  return JSON.parse(localStorage.getItem(orderKey) || 'null') ?? [example]
}
function saveOrder(order:Order) {
  const rest=readOrders().filter(x=>x.id!==order.id)
  localStorage.setItem(orderKey,JSON.stringify([order,...rest]))
}
export function Checkout(){
  const { courses,cart,pending }=useShop()
  const [search]=useSearchParams()
  const direct=search.get('buy')
  const items=courses.filter(c=>direct?c.id===direct:cart.includes(c.id))
  const discount=search.get('coupon')==='LEARN10'
  const [method, choose]=useState<string>('VNPay')
  const nav=useNavigate()
  function createDemo(){
    const id='LH'+Date.now()
    saveOrder({id,date:new Date().toLocaleDateString('vi-VN'),ids:items.map(c=>c.id),amount:totals(items,discount).total,status:'pending',method})
    nav('/payment?order='+id)
  }
  return <main className="cx cx-page wrap"><div className="cx-heading"><h1>Thanh toán</h1>
    <Link className="cx-link" to={direct?'/courses/'+direct:'/cart'}><ArrowLeft size={16}/> Quay lại</Link></div>
    {!items.length?<Empty/>:<div className="cx-split">
      <section className="cx-panel">
        <h2>Phương thức thanh toán</h2>
        {methods.map(([name,detail,Icon])=><label className="cx-method" key={name}>
          <input type="radio" name="method" checked={method===name} onChange={()=>choose(name)}/>
          <Icon size={26}/><div><b>{name}</b><p>{detail}</p></div>
        </label>)}
        <h2>Khóa học của bạn</h2>
        <Items ids={items.map(c=>c.id)}/>
      </section>
      <Summary items={items} discount={discount}>
        <Button size="lg" disabled={pending.length>0} onClick={createDemo}>Thanh toán thử <ArrowRight size={18}/></Button>
        <p>Chỉ tạo đơn mẫu trên trình duyệt. Không thu tiền hoặc mở ứng dụng ngân hàng.</p>
      </Summary>
    </div>}
  </main>
}

export function Payment(){
  const [search]=useSearchParams()
  const [orders, refresh]=useState(readOrders)
  const id=search.get('order')
  const order=id?orders.find(o=>o.id===id):orders[0]
  if(!order) return <main className="cx cx-page wrap"><div className="cx-center cx-panel"><h1>Không tìm thấy đơn hàng</h1><Link className="cx-link" to="/orders">Xem đơn hàng</Link></div></main>
  const [title,body,Icon]=states[order.status]
  return <main className="cx cx-page wrap">
    <div className="cx-result cx-center cx-panel">
      <span className={'cx-state cx-'+order.status}><Icon size={34}/></span>
      <h1 aria-live="polite">{title}</h1><p>{body}</p>
      <div className="cx-meta"><span>Đơn hàng <b>#{order.id}</b></span><span>{order.method}</span><strong>{money(order.amount)}</strong></div>
      {order.status==='activated'&&<Button asChild><Link to={'/student/learn/'+order.ids[0]}>Vào học <ArrowRight size={17}/></Link></Button>}
      {order.status==='failed'&&<Button asChild><Link to={order.ids.length===1?'/checkout?buy='+order.ids[0]:'/cart'}>Thử lại</Link></Button>}
      <Link className="cx-link" to="/orders">Lịch sử đơn hàng <ArrowRight size={16}/></Link>
      <label className="cx-sim">Chọn trạng thái mô phỏng
        <select value={order.status} onChange={e=>{saveOrder({...order,status:e.target.value as Status}); refresh(readOrders())}}>
          {Object.entries(states).map(([key,[label]])=><option key={key} value={key}>{label}</option>)}
        </select>
        <p>Chỉ xem trước giao diện. Không giao dịch hoặc cấp quyền thật.</p>
      </label>
    </div>
  </main>
}

export function Orders(){
  const [filter, change]=useState('')
  const orders=readOrders().filter(o=>!filter||o.status===filter)
  return <main className="cx cx-page wrap">
    <div className="cx-heading"><h1>Lịch sử đơn hàng</h1><select aria-label="Lọc trạng thái" value={filter} onChange={e=>change(e.target.value)}>
      <option value="">Tất cả trạng thái</option>{Object.entries(states).map(([key,[label]])=><option key={key} value={key}>{label}</option>)}
    </select></div>
    <p>Đơn hàng mẫu được lưu trên trình duyệt này.</p>
    {!orders.length&&<div className="cx-center cx-panel"><Receipt size={34}/><h2>Chưa có đơn ở trạng thái này</h2><Button variant="outline" onClick={()=>change('')}>Xóa bộ lọc</Button></div>}
    {orders.map(o=><section className="cx-panel cx-order" key={o.id}>
      <div className="cx-order-head"><b>#{o.id}</b><p>{o.date} · {o.method}</p><span className={'cx-state cx-'+o.status}>{states[o.status][0]}</span></div>
      <Items ids={o.ids}/>
      <div className="cx-order-foot"><strong>Tổng cộng {money(o.amount)}</strong>
        <Link className="cx-link" to={'/payment?order='+o.id}>Xem giao dịch <ArrowRight size={16}/></Link></div>
    </section>)}
  </main>
}
