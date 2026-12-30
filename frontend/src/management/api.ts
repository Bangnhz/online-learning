import axios from 'axios'
import type { Role } from './navigation'
import type { Records } from './records'

type Page = { teacher: string|null, records:Records }

function path(role: Role, page:string, teacher:string, id?:string) {
  const query = role==='instructor' && teacher ? '?instructorId='+encodeURIComponent(teacher) : ''
  return '/api/management/'+role+'/'+(page || 'overview')+(id?'/'+encodeURIComponent(id):'')+query
}

function failure(error:unknown) {
  return new Error(axios.isAxiosError(error) && error.response?.data?.message || 'Không kết nối được máy chủ dữ liệu. Vui lòng thử lại.')
}

export async function loadPage(role:Role,page:string,teacher:string,signal:AbortSignal):Promise<Page> {
  try {
    const {data} = await axios.get<Page>(path(role,page,teacher),{signal,timeout:15000})
    const records:Records = {}
    for (const [name,rows] of Object.entries(data.records)) {
      records[name] = rows.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,String(v ?? '')]))) as Records[string]
    }
    return { teacher:data.teacher,records }
  } catch (err) { throw failure(err) }
}

export async function changePage(role:Role,page:string,teacher:string,values:Record<string,string>,id?:string,remove?:boolean) {
  try {
    await axios.request({url:path(role,page,teacher,id),method:remove?'DELETE':id?'PUT':'POST',
      data:remove?undefined:values,timeout:15000})
  } catch (err) { throw failure(err) }
}
