import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { respond } from './api.mjs'
import { openDatabase } from './store.mjs'

test('Quản trị và giảng dạy trên database trống',async t=>{
  const db = await openDatabase({dataDir:'memory://'})
  const server = createServer((req,res)=>respond(req,res,db))
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(async ()=>{
    await new Promise(resolve=>server.close(resolve))
    await db.close()
  })
  const base = 'http://127.0.0.1:'+server.address().port+'/api/'
  let teacher
  async function request(path,method='GET',data,status=method==='GET'?200:204) {
    const url = new URL(path,base)
    if (teacher && path.startsWith('management/instructor/')) url.searchParams.set('instructorId',teacher)
    const res = await fetch(url,{method,headers:data?{'content-type':'application/json'}:{},body:JSON.stringify(data)})
    const body = await res.text()
    assert.equal(res.status,status,method+' '+path+' '+body.slice(0,250))
    return body && JSON.parse(body)
  }
  const get = async page=>(await request('management/'+page)).records
  const post = (page,data,status)=>request('management/'+page,'POST',data,status)
  const put = (page,id,data,status)=>request('management/'+page+'/'+id,'PUT',data,status)
  const del = (page,id,status)=>request('management/'+page+'/'+id,'DELETE',undefined,status)
  const sql = async (query,params)=>(await db.query(query,params)).rows[0]
  const dates = {startsAt:'2028-05-01T03:00:00Z',endsAt:'2028-05-01T04:00:00Z'}
  let student, course, category, topic
  await t.test('Không tự sinh dữ liệu. Tạo hồ sơ và duyệt giảng viên',async ()=>{
    assert.deepEqual(await request('courses'),[])
    assert.deepEqual(await get('admin/overview'),{accounts:[],courses:[],orders:[]})
    assert.deepEqual(await get('instructor/overview'),{teachers:[]})
    const user = {name:'Test',email:'test@example.org',role:'instructor',status:'active'}
    await post('admin/users',user)
    await post('admin/users',user,409)
    await post('admin/users',{...user,email:'s@example.org',role:'student',name:'Learner'})
    const {users} = await get('admin/users')
    assert.equal(users.length,2)
    assert.ok(users.every(u=>!('password_hash' in u)))
    teacher = users.find(u=>u.role==='instructor').id
    student = users.find(u=>u.role==='student').id
    await put('admin/instructors',teacher,{status:'approved'})
    await put('instructor/profile',teacher,{name:'Tên mới',title:'Giảng viên'})
    assert.equal((await get('admin/instructors')).instructors[0].name,'Tên mới')
    await put('admin/settings','platform',{name:'Site',title:'Title',email:'site@example.org'})
    assert.equal((await get('admin/settings')).settings[0].name,'Site')
  })
  await t.test('Ràng buộc, giao dịch tạo giáo trình, duyệt và cập nhật giá',async ()=>{
    await post('admin/categories',{name:' '},400)
    await post('admin/categories',{name:'C'})
    category = (await get('admin/categories')).categories[0].id
    await put('admin/categories',category,{name:'Cat'})
    await post('admin/topics',{name:'Topic',categoryId:category})
    topic = (await get('instructor/create')).topics[0].id
    await del('admin/categories',category,409)
    const draft = {topicId:topic,name:'Course',image:'/cover.png',level:'Cơ bản',listPrice:'230',price:'120',
      status:'draft',chapter:'One',lesson:'Lesson'}
    await post('instructor/create',{...draft,lesson:''},400)
    assert.equal((await get('admin/courses')).courses.length,0)
    await post('instructor/create',draft)
    course = (await get('admin/courses')).courses[0].id
    assert.deepEqual(await request('courses'),[])
    await put('admin/courses',course,{status:'published'})
    await put('instructor/pricing',course,{listPrice:'230',price:'250'},400)
    await put('instructor/pricing',course,{listPrice:'230',price:'100'})
    const [published] = await request('courses')
    assert.equal(published.price,100)
    assert.equal(published.category,'Cat')
    await post('instructor/curriculum',{courseId:course,name:'Lesson 2',chapter:'One',preview:'false'})
    const lessons = (await get('instructor/curriculum')).curriculum
    assert.equal(lessons.length,2)
    await post('instructor/materials',{lessonId:lessons[0].id,name:'Doc',link:'/doc.pdf'})
    await del('instructor/materials',(await get('instructor/materials')).materials[0].id)
  })
  await t.test('Lớp, lịch, thông báo và mã giảm giá',async ()=>{
    await post('instructor/classes',{courseId:course,name:'Live',seats:'30',status:'open'})
    const classId = (await get('admin/classes')).classes[0].id
    const session = {...dates,classId,link:'https://example.org',status:'scheduled'}
    await post('instructor/schedule',{...session,endsAt:dates.startsAt},400)
    await post('instructor/schedule',session)
    const row = (await get('instructor/meeting')).schedule[0]
    assert.equal(row.link,session.link)
    await put('instructor/schedule',row.id,{...session,status:'live'})
    assert.equal((await get('admin/schedule')).schedule[0].status,'live')
    await post('admin/notifications',{recipientId:student,name:'New',content:'Text'})
    const n = (await get('admin/notifications')).notifications[0]
    assert.equal(n.audience,'Learner')
    await del('admin/notifications',n.id)
    const coupon = {...dates,name:'sale',discount:'20',enabled:'true'}
    await post('admin/coupons',coupon)
    await put('admin/coupons','SALE',{...coupon,enabled:'false'})
    assert.equal((await get('admin/coupons')).coupons[0].status,'disabled')
    await del('admin/coupons','SALE')
  })
  await t.test('Đề, đáp án, chấm bài và phản hồi theo giảng viên',async ()=>{
    await post('instructor/quizzes',{name:'Quiz',courseId:course,minutes:'20'})
    const assessmentId = (await get('instructor/quizzes')).quizzes[0].id
    await post('instructor/questions',{assessmentId,name:'Question',position:1})
    const questionId = (await get('instructor/questions')).questions[0].id
    await post('instructor/choices',{questionId,name:'Choice',correct:'true'})
    assert.equal((await get('instructor/choices')).choices[0].correct,true)
    const submission = await sql(`INSERT INTO lh_assessment.submissions (assessment_id,student_id,submitted_at)
      VALUES ($1,$2,now()) RETURNING id`,[assessmentId,student])
    await put('instructor/grading',submission.id,{score:'8.5',note:'Ok'})
    await sql('INSERT INTO lh_catalog.reviews (course_id,student_id,rating) VALUES ($1,$2,4)',[course,student])
    const review = (await get('instructor/reviews')).reviews[0]
    await put('instructor/reviews',encodeURIComponent(review.id),{note:'Thanks'})
    assert.equal((await get('instructor/reviews')).reviews[0].note,'Thanks')
    await sql("INSERT INTO lh_enrollment.enrollments (student_id,course_id,status) VALUES ($1,$2,'active')",[student,course])
    const {students,outcomes} = await get('admin/performance')
    assert.equal(Number(students[0].score),8.5)
    assert.equal(Number(outcomes[0].score),8.5)
    const first = teacher
    await post('admin/users',{name:'Other',email:'other@example.org',role:'instructor',status:'active'})
    teacher = (await get('admin/instructors')).instructors.find(r=>r.id!==first).id
    await put('admin/instructors',teacher,{status:'approved'})
    assert.equal((await get('instructor/courses')).courses.length,0)
    await put('instructor/pricing',course,{listPrice:100,price:1},404)
    await del('instructor/questions',questionId,404)
    teacher = first
  })
  await t.test('Báo cáo tính giao dịch đã thu và hoàn tiền một lần. Không sửa trạng thái đơn',async ()=>{
    const order = await sql("INSERT INTO lh_orders.orders(student_id,subtotal,status) VALUES ($1,100,'paid') RETURNING id",[student])
    await sql("INSERT INTO lh_orders.order_items VALUES ($1,$2,'Title',100)",[order.id,course])
    const payment = await sql(`INSERT INTO lh_payments.payments(order_id,provider,amount,status,paid_at)
      VALUES ($1,'test',100,'succeeded',now()) RETURNING id`,[order.id])
    await sql("INSERT INTO lh_payments.payments(order_id,provider,amount,status) VALUES ($1,'test',100,'failed')",[order.id])
    await sql("INSERT INTO lh_payments.refunds(payment_id,amount,reason,status) VALUES ($1,15,'reason','succeeded')",[payment.id])
    for (const role of ['admin','instructor']) {
      const {orders} = await get(role+'/revenue')
      assert.equal(orders.length,1)
      assert.equal(+orders[0].gross - orders[0].refunded,85)
    }
    await put('admin/orders',order.id,{status:'failed'},405)
  })
  await t.test('Mở được toàn bộ trang quản lý',async ()=>{
    const pages = {
      admin:'overview users instructors courses categories topics classes schedule certificates orders payments coupons revenue students performance notifications settings',
      instructor:'overview courses create curriculum materials pricing students classes schedule meeting assignments grading quizzes questions choices reviews revenue profile',
    }
    for (const [role,names] of Object.entries(pages)) {
      for (const page of names.split(' ')) assert.ok(await get(role+'/'+page))
    }
  })
})
