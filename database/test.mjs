import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir, mkdtemp, readFile, realpath, rm } from 'node:fs/promises'
import { respond } from './api.mjs'
import { openDatabase } from './store.mjs'

const course = {
  id: 'react', title: 'React cơ bản', category: 'Lập trình', topic: 'React',
  instructor: 'Hoàng Anh', image: '/images/react.webp', rating: 4.8, reviews: 10,
  students: 50, hours: 7.5, lessons: 15, level: 'Cơ bản', price: 100000,
  originalPrice: 250000, badge: '', description: 'Khóa nhập môn React',
}
const courses = [course, { ...course, id: 'angular', title: 'Angular', topic: 'Angular' }]

test('LearnHub PostgreSQL cục bộ', async t => {
  // Không dùng DATABASE_URL hoặc thư mục pgdata thật khi kiểm thử.
  const root = fileURLToPath(new URL('./.local/', import.meta.url))
  await mkdir(root, { recursive: true })
  const tmp = await realpath(root)
  const sandbox = await mkdtemp(join(tmp, 'test-'))
  const dataDir = join(sandbox, 'fixtures')
  let db, server
  t.after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve))
    if (db) await db.close()
    const target = await realpath(sandbox)
    assert.equal(dirname(target), tmp)
    assert.match(basename(target), /^test-[a-z0-9]+$/i)
    await rm(target, { recursive: true })
  })
  db = await openDatabase({ dataDir, courses })
  server = createServer((req, res) => respond(req, res, db))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${server.address().port}/api/`
  async function request(path, method = 'GET', status = method === 'GET' ? 200 : 204) {
    const res = await fetch(base + path, { method })
    assert.equal(res.status, status, `${method} ${path}`)
    if (status !== 204) return res.json()
  }

  await t.test('Khởi động, ánh xạ kiểu dữ liệu và thứ tự catalog', async () => {
    assert.deepEqual(await request('health'), { status: 'ok', database: 'pglite' })
    assert.deepEqual(await request('courses'), courses)
    assert.deepEqual(await request('cart'), [])
    assert.deepEqual(await request('wishlist'), [])
  })

  await t.test('Ràng buộc giá bán, khoá ngoại, thời gian và điểm số', async () => {
    await assert.rejects(db.query('UPDATE lh_catalog.courses SET price = list_price + 1'), { code: '23514' })
    await assert.rejects(db.query("INSERT INTO lh_catalog.sections (course_id, title, position) VALUES ('missing', 'Intro', 1)"), { code: '23503' })
    await assert.rejects(db.query("INSERT INTO lh_orders.coupons VALUES ('SALE', 10, now(), now(), true)"), { code: '23514' })
    await assert.rejects(db.query("INSERT INTO lh_analytics.course_daily (report_date,course_id,average_score_percent) VALUES (current_date,'react',101)"), { code: '23514' })
  })

  await t.test('Thêm lặp, thứ tự và sự độc lập của hai danh sách', async () => {
    await request('cart/angular', 'PUT')
    await Promise.all([request('cart/react', 'PUT'), request('cart/react', 'PUT')])
    await request('wishlist/react', 'PUT')
    await request('cart/missing', 'PUT', 404)
    await request('cart', 'POST', 405)
    assert.deepEqual(await request('cart'), ['angular', 'react'])
    assert.deepEqual(await request('wishlist'), ['react'])
    await request('cart/react', 'DELETE')
    await request('cart/react', 'DELETE')
  })

  await t.test('Khởi động lại không ghi đè giá hoặc trạng thái đã lưu', async () => {
    await db.query("UPDATE lh_catalog.courses SET price = 80000 WHERE id = 'react'")
    await db.close()
    db = null
    db = await openDatabase({ dataDir, courses })
    assert.deepEqual(await request('cart'), ['angular'])
    assert.deepEqual(await request('wishlist'), ['react'])
    assert.equal((await request('courses'))[0].price, 80000)
    await request('wishlist/react', 'DELETE')
    assert.deepEqual(await request('wishlist'), [])
    await db.query("UPDATE lh_catalog.courses SET status = 'hidden' WHERE id = 'angular'")
    await request('cart/angular', 'PUT', 404)
    assert.deepEqual(await request('cart'), [])
    assert.equal((await request('courses')).length, 1)
  })

  await t.test('Dữ liệu mẫu từ data/courses.json khớp với kết quả API', async () => {
    await db.close()
    db = null
    const liveDir = join(sandbox, 'catalog')
    const expected = JSON.parse(await readFile(new URL('../data/courses.json', import.meta.url), 'utf8'))
    // Ghi trùng khóa khiến cả transaction bị hủy. Lần sau vẫn khởi động được.
    await assert.rejects(openDatabase({ dataDir: liveDir, courses: [course, course] }), { code: '23505' })
    db = await openDatabase({ dataDir: liveDir, fixtures: true })
    assert.deepEqual(await request('courses'), expected)
  })
})
