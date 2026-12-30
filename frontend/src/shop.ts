import { create } from 'zustand'
import axios from 'axios'

export type Course = {
  id:string, title:string, category:string, topic:string, instructor:string, image:string,
  rating:number, reviews:number, students:number, hours:number, lessons:number,
  level:string, price:number, originalPrice:number, badge:string, description:string
}
export const money = (value: number) => value.toLocaleString('vi-VN') + 'đ'
export const count = (value: number) => value.toLocaleString('vi-VN')
export const normalize = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ','d').trim()
export const matches = (c: Course, search: string) =>
  normalize([c.title,c.instructor,c.topic,c.category].join(' ')).includes(normalize(search))
const env = import.meta.env
const urls = {
  courses: env.VITE_COURSES_URL || '/api/courses',
  cart: env.VITE_CART_URL || '/api/cart',
  wishlist: env.VITE_WISHLIST_URL || '/api/wishlist'
}
type List = 'cart'|'wishlist'
type Role = 'student' | 'instructor' | 'admin' | 'guest'
const api = axios.create({timeout: 15000})
const getList = async (kind:List): Promise<string[]> => (await api.get<string[]>(urls[kind])).data

interface Shop {
  courses:Course[]
  cart:string[]
  wishlist:string[]
  loading:boolean
  error:boolean
  message:string
  pending:string[]
  role:Role
  switchRole:(role:Role)=>void
  load:()=>Promise<void>
  refreshCatalog:()=>Promise<void>
  notify:(message:string)=>void
  setItem:(kind:List,id:string,add:boolean)=>Promise<boolean>
}
let timer:ReturnType<typeof setTimeout>
export const useShop = create<Shop>((set,get)=>({
  courses:[],cart:[],wishlist:[],loading:true,error:false,message:'',pending:[],
  role:(sessionStorage.getItem('lh-role') as Role) || 'guest',
  switchRole: role=>{sessionStorage.setItem('lh-role',role); set({role})},
  load:async()=>{
    set({loading:true,error:false})
    await get().refreshCatalog()
  },
  refreshCatalog:async()=>{
    try {
      const [courses,cart,wishlist] = await Promise.all([
        api.get<Course[]>(urls.courses).then(r=>r.data),
        getList('cart'),getList('wishlist')
      ])
      if (![courses,cart,wishlist].every(Array.isArray)) throw new Error('invalid response')
      set({courses,cart,wishlist,loading:false})
    } catch { set({error:true,loading:false}) }
  },
  notify:message=>{
    clearTimeout(timer)
    set({message})
    timer=setTimeout(()=>set({message:''}),3000)
  },
  setItem:async(kind,id,add)=>{
    const key=kind+':'+id
    if(get().pending.includes(key)) return false
    if(get()[kind].includes(id) === add) return true
    set(s=>({pending:[...s.pending,key]}))
    try {
      const url=urls[kind]+'/'+encodeURIComponent(id)
      if(add) await api.put(url)
      else await api.delete(url)
      const next=add?[...get()[kind],id]:get()[kind].filter(x=>x!==id)
      set({[kind]:next})
      get().notify(kind==='cart'?(add?'Đã thêm vào giỏ hàng':'Đã xóa khỏi giỏ hàng'):(add?'Đã lưu vào danh sách yêu thích':'Đã bỏ yêu thích'))
      return true
    } catch {
      get().notify('Không lưu được thay đổi. Kiểm tra kết nối và thử lại.')
      return false
    } finally {
      set(s=>({pending:s.pending.filter(x=>x!==key)}))
    }
  }
}))
