import { demoStudent } from './store.mjs'
import { management } from './management/api.mjs'

const catalogSql = `
  SELECT c.id, c.title, g.name AS category, t.name AS topic, p.full_name AS instructor,
         c.cover_url AS image, coalesce(s.rating, 0)::float8 AS rating,
         coalesce(s.reviews, 0) AS reviews, coalesce(s.students, 0) AS students,
         coalesce(s.hours, 0)::float8 AS hours, coalesce(s.lessons, 0) AS lessons,
         c.level, c.price, c.list_price AS "originalPrice", c.badge, c.description
  FROM lh_catalog.courses c
  JOIN lh_catalog.topics t ON c.topic_id = t.id
  JOIN lh_catalog.categories g ON t.category_id = g.id
  JOIN lh_users.profiles p ON c.instructor_id = p.id
  LEFT JOIN lh_catalog.course_stats s ON s.course_id = c.id
  WHERE c.status = 'published'
  ORDER BY c.display_order`

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}

// Chỉ dùng qua proxy cục bộ. Vai trò xem thử trên giao diện không xác thực người dùng.
export async function respond(req, res, ready) {
  try {
    const url = new URL(req.url, 'http://127.0.0.1')
    const { pathname } = url
    const db = await ready
    if (pathname.startsWith('/api/management/')) return await management(req, res, db, url, send)
    req.resume()
    if (req.method === 'GET' && pathname === '/api/health') {
      await db.query('SELECT 1')
      return send(res, 200, { status: 'ok', database: db.kind })
    }
    if (req.method === 'GET' && pathname === '/api/courses') {
      return send(res, 200, (await db.query(catalogSql)).rows)
    }
    const match = /^\/api\/(cart|wishlist)(?:\/([a-zA-Z0-9_-]{1,100}))?$/.exec(pathname)
    if (!match) return send(res, 404, { message: 'Đường dẫn không tồn tại' })
    const [, list, courseId] = match
    // Hai tên bảng cố định. Dữ liệu do người dùng gửi luôn đi qua tham số SQL.
    const table = list === 'cart' ? 'lh_cart.items' : 'lh_cart.wishlist'
    if (req.method === 'GET' && !courseId) {
      const { rows } = await db.query(`
        SELECT i.course_id FROM ${table} i JOIN lh_catalog.courses c ON c.id = i.course_id
        WHERE i.student_id = $1 AND c.status = 'published' ORDER BY i.position`, [demoStudent])
      return send(res, 200, rows.map(row => row.course_id))
    }
    if (req.method === 'PUT' && courseId) {
      const { rows } = await db.query(`
        WITH available AS (
          SELECT id FROM lh_catalog.courses WHERE id = $2 AND status = 'published'
        ), added AS (
          INSERT INTO ${table} (student_id, course_id)
          SELECT $1, id FROM available ON CONFLICT DO NOTHING
        )
        SELECT id FROM available`, [demoStudent, courseId])
      if (!rows.length) return send(res, 404, { message: 'Không tìm thấy khóa học' })
      return send(res, 204)
    }
    if (req.method === 'DELETE' && courseId) {
      await db.query(`DELETE FROM ${table} WHERE student_id = $1 AND course_id = $2`, [demoStudent, courseId])
      return send(res, 204)
    }
    res.setHeader('Allow', courseId ? 'PUT, DELETE' : 'GET')
    return send(res, 405, { message: 'Phương thức không được hỗ trợ' })
  } catch (error) {
    console.error('Yêu cầu dữ liệu thất bại', error.code ?? error.name)
    return send(res, 503, { message: 'Không thể truy cập cơ sở dữ liệu' })
  }
}
