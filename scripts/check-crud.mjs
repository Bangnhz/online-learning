// Run the packaged services against disposable copies of the real schema.
import { strict as assert } from 'node:assert'
import { randomUUID } from 'node:crypto'
import { demoStudent as student } from '../database/store.mjs'
import { withJdbcService } from './with-jdbc-service.mjs'

const startsAt = '2027-02-01T01:00:00Z'
const endsAt = '2027-02-01T02:00:00Z'

function client(base) {
  async function request(method, path, data, expected = 200) {
    const response = await fetch(base + path, {
      method,
      headers: data && { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    })
    const text = await response.text()
    assert.equal(response.status, expected, method + ' ' + path + ' → ' + response.status + ' ' + text)
    return text ? JSON.parse(text) : null
  }

  const get = (path, status) => request('GET', path, undefined, status)
  const post = (path, data, status = 201) => request('POST', path, data, status)
  const put = (path, data, status) => request('PUT', path, data, status)
  const del = (path, status = 204) => request('DELETE', path, undefined, status)
  async function roundTrip(path, data, changes, key = 'id') {
    const saved = await post(path, data)
    assert.ok(saved[key])
    const item = path + '/' + saved[key]
    assert.deepEqual(await get(item), saved)
    const updated = await put(item, { ...data, ...changes })
    assert.deepEqual(await get(item), updated)
    for (const [name, value] of Object.entries(changes)) assert.deepEqual(updated[name], value)
    await del(item)
    await get(item, 404)
  }

  async function readOnly(path, key) {
    const page = await get(path + '?size=1')
    assert.equal(page.size, 1)
    assert.equal(page.items.length, 1)
    assert.deepEqual(await get(path + '/' + key), page.items[0])
    await post(path, {}, 405)
    await put(path + '/' + key, {}, 405)
    await del(path + '/' + key, 405)
    return page.items[0]
  }

  return { get, post, put, del, roundTrip, readOnly }
}

const checks = {
  async course({ get, post, put, del, roundTrip }) {
    const courses = '/courses'
    const categories = courses + '/categories'
    const topics = courses + '/topics'
    const sample = await get('/courses/react')
    const { instructorId, coverUrl, level } = sample
    assert.equal(sample.price, 499000)
    const page = await get('/courses?q=react&status=PUBLISHED&size=1')
    assert.equal(page.items.length, 1)
    assert.ok(page.items[0].title.toLowerCase().includes('react'))
    assert.equal((await get('/courses?q=%25')).total, 0)
    await get('/courses?size=101', 400)
    await get('/courses?page=-1', 400)
    await get('/courses/unknown', 404)
    await post(categories, { name: '  ' }, 400)
    await post(categories, { name: 'SQL', id: 5 }, 400)
    const category = await post(categories, { name: 'Thử nghiệm' })
    await post(categories, { name: category.name }, 409)
    const catPath = categories + '/' + category.id
    await put(catPath, { name: 'Kiểm thử' })
    assert.equal((await get(catPath)).name, 'Kiểm thử')
    const topic = await post(topics, { categoryId: category.id, name: 'Kafka' })
    const topicPath = topics + '/' + topic.id
    await put(topicPath, { categoryId: category.id, name: 'Kafka cơ bản' })
    assert.equal((await get(topics + '?categoryId=' + category.id)).total, 1)
    await del(catPath, 409)

    const draft = { id: 'crud-demo', title: 'Demo', instructorId, topicId: topic.id, coverUrl, level,
      listPrice: 200000, price: 150000 }
    await post(courses, { ...draft, price: 300000 }, 400)
    await post(courses, { ...draft, id: 'topics' }, 400)
    await post(courses, { ...draft, topicId: 9999999 }, 409)
    const created = await post(courses, draft)
    assert.equal(created.status, 'DRAFT')
    assert.ok(created.createdAt && created.displayOrder)
    await post(courses, { ...draft, title: 'Ghi đè' }, 409)
    const path = courses + '/' + draft.id
    assert.deepEqual(await get(path), created)
    await put(path, { ...draft, id: 'other' }, 400)
    await put(path, { ...draft, price: -1 }, 400)
    const published = await put(path, { ...draft, status: 'published' })
    assert.equal(published.status, 'PUBLISHED')
    assert.deepEqual(await get(path), published)

    const section = { courseId: draft.id, title: 'Chương một', position: 1 }
    const sections = courses + '/sections'
    const sectionPath = sections + '/' + (await post(sections, section)).id
    await post(sections, section, 409)
    const { id: sectionId } = await put(sectionPath, { ...section, position: 2 })
    const lesson = { sectionId, title: 'Bài 1', position: 1 }
    const lessons = courses + '/lessons'
    const lessonPath = lessons + '/' + (await post(lessons, lesson)).id
    const { id: lessonId } = await put(lessonPath, { ...lesson, preview: true })
    assert.equal((await get(lessons + '?sectionId=' + sectionId)).items[0].preview, true)
    await roundTrip(courses + '/materials', { lessonId, title: 'Tài liệu', fileUrl: '/a.pdf' }, { title: 'Slide' })
    const review = courses + '/reviews/' + draft.id + '/' + student
    await put(review, { rating: 6 }, 400)
    await put(review, { rating: 5 })
    await put(review, { rating: 4, body: 'Tốt' })
    assert.equal((await get(review)).rating, 4)
    assert.equal((await get(courses + '/reviews?courseId=' + draft.id)).total, 1)
    await del(path, 409)
    await del(review)
    await del(lessonPath)
    await del(sectionPath)
    await del(path)
    await get(path, 404)
    await del(topicPath)
    await del(catPath)
    assert.equal((await get(courses + '/stats/react')).rating, 4.9)
  },

  async auth({ get, post, roundTrip, readOnly }, db) {
    await db.query("UPDATE lh_auth.accounts SET password_hash = 'test-only' WHERE id = $1", [student])
    assert.equal('passwordHash' in await get('/auth/accounts/' + student), false)
    assert.equal('passwordHash' in (await get('/auth/accounts?q=minhanh')).items[0], false)
    await post('/auth/accounts', { email: 'invalid' }, 400)
    await post('/auth/accounts', { email: 'a@example.com', passwordHash: 'x' }, 400)
    await roundTrip('/auth/accounts', { email: 'User@Example.org' }, { status: 'LOCKED' })
    assert.equal((await get('/auth/roles?accountId=' + student)).items[0].id.role, 'STUDENT')
    await get('/auth/roles/' + student + '/STUDENT')
  },

  async user({ get, post, put, del, roundTrip }, db) {
    const id = randomUUID()
    await db.query("INSERT INTO lh_auth.accounts (id, email) VALUES ($1, 'test@example.com')", [id])
    const data = { id, fullName: 'Nguyễn Văn An' }
    await post('/users', data)
    await post('/users', data, 409)
    await put('/users/' + id, { ...data, bio: 'Hello' })
    assert.equal((await get('/users/' + id)).bio, 'Hello')
    await roundTrip('/users/instructors', { id, qualifications: 'Java' }, { status: 'APPROVED' })
    await del('/users/' + id)
    await get('/users/' + id, 404)
  },

  async cart({ get, put, del }) {
    for (const path of ['/cart', '/wishlist']) {
      const query = '?studentId=' + student
      const item = path + '/react' + query
      await get(path, 400)
      await put(item, undefined, 204)
      await put(item, undefined, 204)
      assert.deepEqual(await get(path + query), ['react'])
      await del(item)
      await del(item)
      assert.deepEqual(await get(path + query), [])
      await put(path + '/unknown' + query, undefined, 409)
    }
  },

  async order({ post, roundTrip, readOnly }, db) {
    const coupon = { code: 'HOC20', percentOff: 20, startsAt, endsAt }
    await post('/orders/coupons', { ...coupon, endsAt: startsAt }, 400)
    await post('/orders/coupons', { ...coupon, percentOff: 101 }, 400)
    await roundTrip('/orders/coupons', coupon, { enabled: false }, 'code')
    const id = await seedOrder(db)
    await db.query("INSERT INTO lh_orders.order_items VALUES ($1,'react','React',100)", [id])
    assert.equal((await readOnly('/orders', id)).total, 100)
    await readOnly('/orders/items', id + '/react')
  },

  async payment({ readOnly }, db) {
    const order = await seedOrder(db)
    const payment = randomUUID(), refund = randomUUID()
    await db.query(`INSERT INTO lh_payments.payments (id, order_id, provider, amount, status, paid_at)
      VALUES ($1,$2,'demo',100,'succeeded',now())`, [payment, order])
    await db.query(`INSERT INTO lh_payments.refunds (id, payment_id, amount, reason)
      VALUES ($1,$2,100,'demo')`, [refund, payment])
    assert.equal('providerRef' in await readOnly('/payments', payment), false)
    assert.equal('providerRef' in await readOnly('/payments/refunds', refund), false)
  },

  async enrollment({ readOnly }, db) {
    const id = await seedEnrollment(db)
    assert.equal((await readOnly('/enrollments', id)).studentId, student)
  },

  async learning({ put, get, del, roundTrip }, db) {
    const enrollmentId = await seedEnrollment(db)
    const sectionId = randomUUID(), lessonId = randomUUID()
    await db.query("INSERT INTO lh_catalog.sections VALUES ($1,'react','Section',1)", [sectionId])
    await db.query(`INSERT INTO lh_catalog.lessons (id, section_id, title, position)
      VALUES ($1,$2,'Lesson',1)`, [lessonId, sectionId])
    const note = { enrollmentId, lessonId, playbackSeconds: 5, body: 'Ghi chú' }
    await roundTrip('/learning/notes', note, { playbackSeconds: 8 })
    const progress = '/learning/progress/' + enrollmentId + '/' + lessonId
    await put(progress, { playbackSeconds: -5, completed: false }, 400)
    await put(progress, { playbackSeconds: 30, completed: true })
    const saved = await get(progress)
    assert.ok(saved.completedAt)
    await put(progress, { playbackSeconds: 50, completed: true })
    assert.equal((await get(progress)).completedAt, saved.completedAt)
    await put(progress, { playbackSeconds: 1, completed: false })
    assert.equal((await get(progress)).completedAt, null)
    await del(progress)
    await get(progress, 404)
  },

  async 'live-class'({ get, post, put, del, roundTrip, readOnly }, db) {
    const { rows: [{ id: instructorId }] } = await db.query('SELECT id FROM lh_users.instructors LIMIT 1')
    const path = '/live-classes'
    const data = { instructorId, title: 'Java', capacity: 20 }
    await post(path, { ...data, capacity: 0 }, 400)
    const { id: classId } = await post(path, data)
    await put(path + '/' + classId, { ...data, capacity: 30 })
    assert.equal((await get(path + '/' + classId)).capacity, 30)
    const time = { classId, startsAt, endsAt }
    await post(path + '/sessions', { ...time, endsAt: startsAt }, 400)
    await roundTrip(path + '/sessions', time, { meetingUrl: 'https://example.org/room' })
    await del(path + '/' + classId)
    const other = await post(path, data)
    await db.query('INSERT INTO lh_live.registrations (class_id, student_id) VALUES ($1,$2)', [other.id, student])
    await readOnly(path + '/registrations', other.id + '/' + student)
  },

  async assessment({ get, post, put, del, readOnly }, db) {
    const base = '/assessments'
    const quiz = { courseId: 'react', kind: 'QUIZ', title: 'Quiz' }
    const { id: assessmentId } = await post(base, quiz)
    await put(base + '/' + assessmentId, { ...quiz, durationMinutes: 20 })
    const question = { assessmentId, position: 1, prompt: 'Câu 1?' }
    const { id: questionId } = await post(base + '/questions', question)
    await put(base + '/questions/' + questionId, { ...question, position: 2 })
    const choice = { questionId, label: 'A', correct: true }
    const saved = await post(base + '/choices', choice)
    const choicePath = base + '/choices/' + saved.id
    assert.equal('correct' in saved, false)
    await put(choicePath, { ...choice, label: 'B' })
    assert.equal((await get(choicePath)).label, 'B')
    await del(choicePath)
    await del(base + '/questions/' + questionId)
    await del(base + '/' + assessmentId)
    const assessment = await post(base, quiz)
    const q = await post(base + '/questions', { ...question, assessmentId: assessment.id })
    const c = await post(base + '/choices', { ...choice, questionId: q.id })
    const submission = randomUUID()
    await db.query(`INSERT INTO lh_assessment.submissions (id, assessment_id, student_id)
      VALUES ($1,$2,$3)`, [submission, assessment.id, student])
    await db.query('INSERT INTO lh_assessment.answers VALUES ($1,$2,$3)', [submission, q.id, c.id])
    await readOnly(base + '/submissions', submission)
    await readOnly(base + '/answers', submission + '/' + q.id)
  },

  async certificate({ readOnly }, db) {
    const enrollment = await seedEnrollment(db)
    const id = randomUUID()
    await db.query(`INSERT INTO lh_certificates.certificates (id, enrollment_id, code)
      VALUES ($1,$2,'CERT01')`, [id, enrollment])
    await readOnly('/certificates', id)
  },

  async notification({ post, get, put, del }) {
    const data = { recipientId: student, title: 'Demo', body: 'Hello' }
    const { id } = await post('/notifications', data)
    const path = '/notifications/' + id
    await put(path, { ...data, title: 'Lịch học' })
    assert.equal((await get('/notifications?recipientId=' + student)).items[0].title, 'Lịch học')
    await put(path + '/read?read=true')
    assert.ok((await get(path)).readAt)
    await put(path + '/read?read=false')
    assert.equal((await get(path)).readAt, null)
    await del(path)
    await get(path, 404)
  },

  async analytics({ readOnly }, db) {
    await db.query("INSERT INTO lh_analytics.course_daily (report_date,course_id) VALUES ('2027-02-01','react')")
    await readOnly('/analytics/daily', '2027-02-01/react')
  },
}

async function seedOrder(db) {
  const id = randomUUID()
  await db.query('INSERT INTO lh_orders.orders (id, student_id, subtotal) VALUES ($1,$2,100)', [id, student])
  return id
}

async function seedEnrollment(db) {
  const id = randomUUID()
  await db.query("INSERT INTO lh_enrollment.enrollments (id, student_id, course_id) VALUES ($1,$2,'react')", [id, student])
  return id
}

const selected = process.argv.slice(2)
for (const name of selected.length ? selected : Object.keys(checks)) {
  assert.ok(Object.hasOwn(checks, name), 'Tên service không hợp lệ')
  await withJdbcService(name, async (base, db) => {
    await checks[name](client(base), db)
    console.log('OK HTTP', name + '-service')
  })
}
