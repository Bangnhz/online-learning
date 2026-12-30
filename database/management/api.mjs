import { readPage } from './read.mjs'
import { writeAdmin } from './admin.mjs'
import { writeInstructor } from './instructor.mjs'
import { RequestError, requireRow } from './fields.mjs'

async function readBody(req) {
  if (req.method === 'DELETE') return {}
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new RequestError('Cần dữ liệu JSON.', 415)
  const chunks = []
  let bytes = 0
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > 256 * 1024) throw new RequestError('Nội dung quá dài.', 413)
    chunks.push(chunk)
  }
  let body
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch {}
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new RequestError('Nội dung không hợp lệ.')
  return body
}

export async function management(req, res, db, url, send) {
  const match = /^\/api\/management\/(admin|instructor)\/([a-z]+)(?:\/([^/]+))?$/.exec(url.pathname)
  if (!match) return send(res, 404, { message: 'Không tìm thấy trang quản lý.' })
  const [, role, page, key] = match
  const teacher = role === 'instructor' ? url.searchParams.get('instructorId') : null
  try {
    if (req.method === 'GET' && !key) {
      const data = await readPage(db, role, page, teacher)
      if (!data) throw new RequestError('Không tìm thấy trang hoặc hồ sơ giảng viên.', 404)
      return send(res, 200, data)
    }
    if (!(key ? ['PUT','DELETE'] : ['POST']).includes(req.method)) throw new RequestError('Phương thức không hỗ trợ.', 405)
    const id = key ? decodeURIComponent(key) : null
    const values = await readBody(req)
    await db.transaction(async tx => {
      const change = { page, id, values, deleting: req.method === 'DELETE' }
      if (role === 'admin') await writeAdmin(tx, change)
      else {
        if (!teacher) throw new RequestError('Chưa chọn giảng viên.')
        requireRow(await tx.query(`SELECT i.id FROM lh_users.instructors i JOIN lh_auth.accounts a USING (id)
          WHERE i.id=$1 AND i.status='approved' AND a.status='active' FOR UPDATE`, [teacher]))
        await writeInstructor(tx, change, teacher)
      }
    })
    return send(res, 204)
  } catch (error) {
    if (error instanceof RequestError) return send(res, error.status, { message: error.message })
    if (error.code === '23505') return send(res, 409, { message: 'Dữ liệu trùng với bản ghi đã tồn tại.' })
    if (error.code === '23503') return send(res, 409, { message: 'Bản ghi đang được sử dụng hoặc dữ liệu liên kết không còn tồn tại.' })
    if (error.code?.startsWith('22') || ['23514','23502'].includes(error.code) || error instanceof URIError) {
      return send(res, 400, { message: 'Kiểm tra lại giá trị, mã và thời gian đã nhập.' })
    }
    throw error
  }
}
