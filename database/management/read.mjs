// Mỗi màn hình chỉ truy vấn các bảng liên quan. Trường trạng thái giữ mã PostgreSQL.
const adminQueries = {
  users: `
    SELECT a.id, p.full_name AS name, a.email, a.status,
      (SELECT string_agg(role, ',' ORDER BY role) FROM lh_auth.account_roles WHERE account_id=a.id) AS role
    FROM lh_auth.accounts a LEFT JOIN lh_users.profiles p USING (id)
    ORDER BY a.created_at DESC, a.id`,
  instructors: `
    SELECT i.id, p.full_name AS name, a.email, i.status, i.qualifications,
      (SELECT count(*) FROM lh_catalog.courses WHERE instructor_id=i.id) AS count
    FROM lh_users.instructors i JOIN lh_users.profiles p USING (id)
    JOIN lh_auth.accounts a USING (id) ORDER BY p.full_name, i.id`,
  categories: `
    SELECT g.id, g.name, count(DISTINCT t.id) AS topics, count(c.id) AS count
    FROM lh_catalog.categories g LEFT JOIN lh_catalog.topics t ON t.category_id=g.id
    LEFT JOIN lh_catalog.courses c ON c.topic_id=t.id GROUP BY g.id ORDER BY g.name`,
  topics: `
    SELECT t.id, t.name, g.name AS category, g.id AS "categoryId",
      g.name || ' / ' || t.name AS label, count(c.id) AS count
    FROM lh_catalog.topics t JOIN lh_catalog.categories g ON g.id=t.category_id
    LEFT JOIN lh_catalog.courses c ON c.topic_id=t.id GROUP BY t.id,g.id ORDER BY g.name,t.name`,
  certificates: `
    SELECT cert.id, cert.code, p.full_name AS name, c.title AS course, cert.issued_at AS date,
      cert.file_url AS link, CASE WHEN cert.revoked_at IS NULL THEN 'issued' ELSE 'revoked' END AS status
    FROM lh_certificates.certificates cert JOIN lh_enrollment.enrollments e ON e.id=cert.enrollment_id
    JOIN lh_users.profiles p ON p.id=e.student_id JOIN lh_catalog.courses c ON c.id=e.course_id
    ORDER BY cert.issued_at DESC`,
  payments: `
    SELECT pay.id, pay.order_id AS "order", pay.provider AS method, pay.amount AS price, pay.status,
      p.full_name AS name, pay.created_at AS date, pay.paid_at AS "paidAt"
    FROM lh_payments.payments pay JOIN lh_orders.orders o ON o.id=pay.order_id
    JOIN lh_users.profiles p ON p.id=o.student_id ORDER BY pay.created_at DESC`,
  coupons: `
    SELECT code AS id, code AS name, percent_off AS discount, starts_at AS "startsAt",
      ends_at AS "endsAt", enabled,
      CASE WHEN NOT enabled THEN 'disabled' WHEN ends_at <= now() THEN 'expired'
           WHEN starts_at > now() THEN 'scheduled' ELSE 'active' END AS status
    FROM lh_orders.coupons ORDER BY ends_at DESC, code`,
  notifications: `
    SELECT n.id, n.title AS name, n.body AS content, n.action_url AS link,
      n.recipient_id AS "recipientId", p.full_name AS audience, n.created_at AS date,
      CASE WHEN n.read_at IS NULL THEN 'unread' ELSE 'read' END AS status
    FROM lh_notifications.notifications n JOIN lh_users.profiles p ON p.id=n.recipient_id
    ORDER BY n.created_at DESC`,
  recipients: `SELECT p.id, p.full_name || ' · ' || a.email AS name
    FROM lh_users.profiles p JOIN lh_auth.accounts a USING (id) ORDER BY p.full_name`,
  settings: `SELECT name,title,support_email AS email,description FROM lh_meta.platform_settings`,
  accounts: `SELECT a.id, a.created_at AS date FROM lh_auth.accounts a
    JOIN lh_auth.account_roles r ON r.account_id=a.id WHERE r.role='student'`,
}

// $1 là mã giảng viên. Các báo cáo của quản trị viên dùng NULL để xem toàn nền tảng.
const scopedQueries = {
  courses: `
    SELECT c.id,c.title AS name,c.description,c.cover_url AS image,c.level,c.price,
      c.list_price AS "listPrice", c.status, p.full_name AS instructor, t.id AS "topicId",
      t.name AS topic,g.name AS category, c.created_at AS date,
      (SELECT count(*) FROM lh_enrollment.enrollments e
        WHERE e.course_id=c.id AND e.status IN ('active','completed')) AS students
    FROM lh_catalog.courses c JOIN lh_catalog.topics t ON t.id=c.topic_id
    JOIN lh_catalog.categories g ON g.id=t.category_id JOIN lh_users.profiles p ON p.id=c.instructor_id
    WHERE ($1::uuid IS NULL OR c.instructor_id=$1) ORDER BY c.display_order DESC`,
  classes: `
    SELECT l.id,l.title AS name, l.course_id AS "courseId", c.title AS course,
      p.full_name AS instructor,l.capacity AS seats,l.status,
      (SELECT count(*) FROM lh_live.registrations r WHERE r.class_id=l.id AND r.status='confirmed') AS enrolled
    FROM lh_live.classes l LEFT JOIN lh_catalog.courses c ON c.id=l.course_id
    JOIN lh_users.profiles p ON p.id=l.instructor_id
    WHERE ($1::uuid IS NULL OR l.instructor_id=$1) ORDER BY l.title,l.id`,
  schedule: `
    SELECT s.id, s.class_id AS "classId", l.title AS name, c.title AS course,
      s.starts_at AS "startsAt",s.ends_at AS "endsAt",s.meeting_url AS link,s.status
    FROM lh_live.sessions s JOIN lh_live.classes l ON l.id=s.class_id
    LEFT JOIN lh_catalog.courses c ON c.id=l.course_id
    WHERE ($1::uuid IS NULL OR l.instructor_id=$1) ORDER BY s.starts_at`,
  profile: `SELECT p.id,p.full_name AS name,p.headline AS title,p.bio AS description,a.email
    FROM lh_users.profiles p JOIN lh_auth.accounts a USING (id) WHERE p.id=$1`,
  curriculum: `
    SELECT l.id, s.course_id AS "courseId", c.title AS course, s.title AS chapter, l.title AS name,
      l.position, l.video_url AS video, l.content, l.duration_seconds AS duration, l.is_preview AS preview
    FROM lh_catalog.lessons l JOIN lh_catalog.sections s ON l.section_id=s.id
    JOIN lh_catalog.courses c ON c.id=s.course_id WHERE c.instructor_id=$1
    ORDER BY c.display_order,s.position,l.position`,
  materials: `SELECT m.id,m.title AS name,m.file_url AS link,l.id AS "lessonId",l.title AS lesson,c.title AS course
    FROM lh_catalog.materials m JOIN lh_catalog.lessons l ON m.lesson_id=l.id
    JOIN lh_catalog.sections s ON l.section_id=s.id JOIN lh_catalog.courses c ON c.id=s.course_id
    WHERE c.instructor_id=$1 ORDER BY c.display_order,s.position,l.position,m.title`,
  assessments: `
    SELECT a.id,a.title AS name,a.course_id AS "courseId",c.title AS course,a.kind,a.instructions AS content,
      a.duration_minutes AS minutes,a.deadline, (SELECT count(*) FROM lh_assessment.questions q
      WHERE q.assessment_id=a.id) AS questions
    FROM lh_assessment.assessments a JOIN lh_catalog.courses c ON c.id=a.course_id
    WHERE c.instructor_id=$1 ORDER BY a.deadline,a.title`,
  questions: `
    SELECT q.id,q.prompt AS name,q.position,a.id AS "assessmentId",a.title AS quiz,c.title AS course,
      (SELECT count(*) FROM lh_assessment.choices WHERE question_id=q.id) AS choices
    FROM lh_assessment.questions q JOIN lh_assessment.assessments a ON a.id=q.assessment_id
    JOIN lh_catalog.courses c ON c.id=a.course_id WHERE c.instructor_id=$1 AND a.kind='quiz'
    ORDER BY c.display_order,a.title,q.position`,
  choices: `
    SELECT x.id,x.label AS name,x.is_correct AS correct,q.id AS "questionId",q.prompt AS question,a.title AS quiz
    FROM lh_assessment.choices x JOIN lh_assessment.questions q ON q.id=x.question_id
    JOIN lh_assessment.assessments a ON a.id=q.assessment_id JOIN lh_catalog.courses c ON c.id=a.course_id
    WHERE c.instructor_id=$1 AND a.kind='quiz' ORDER BY a.title,q.position,x.label`,
  grading: `
    SELECT s.id, p.full_name AS name,a.title AS assignment,s.body AS content,s.file_url AS link,
      s.score_percent/10 AS score,s.feedback AS note,s.attempt,
      CASE WHEN s.score_percent IS NULL THEN 'ungraded' ELSE 'graded' END AS status
    FROM lh_assessment.submissions s JOIN lh_assessment.assessments a ON a.id=s.assessment_id
    JOIN lh_catalog.courses c ON c.id=a.course_id JOIN lh_users.profiles p ON p.id=s.student_id
    WHERE c.instructor_id=$1 AND s.submitted_at IS NOT NULL ORDER BY s.submitted_at DESC`,
  reviews: `
    SELECT r.course_id || ':' || r.student_id AS id, p.full_name AS name, c.title AS course,
      r.rating,r.body AS content,r.instructor_reply AS note,
      CASE WHEN coalesce(r.instructor_reply,'')='' THEN 'waiting' ELSE 'replied' END AS status
    FROM lh_catalog.reviews r JOIN lh_catalog.courses c ON c.id=r.course_id
    JOIN lh_users.profiles p ON p.id=r.student_id WHERE ($1::uuid IS NULL OR c.instructor_id=$1)
    ORDER BY r.created_at DESC`,
  students: `
    SELECT e.id,e.student_id AS "studentId",p.full_name AS name,c.title AS course,
      e.status,e.created_at AS date,e.completed_at AS "completedAt",
      (SELECT round(avg(sub.score_percent)/10,2) FROM lh_assessment.submissions sub
        JOIN lh_assessment.assessments a ON a.id=sub.assessment_id
        WHERE a.course_id=e.course_id AND sub.student_id=e.student_id AND sub.submitted_at IS NOT NULL) AS score,
      CASE WHEN e.status='completed' THEN 100 ELSE
        (SELECT round(100.0 * count(lp.completed_at) / nullif(count(*),0))
         FROM lh_catalog.sections s JOIN lh_catalog.lessons l ON l.section_id=s.id
         LEFT JOIN lh_learning.lesson_progress lp ON lp.enrollment_id=e.id AND lp.lesson_id=l.id
         WHERE s.course_id=e.course_id) END AS progress
    FROM lh_enrollment.enrollments e JOIN lh_users.profiles p ON p.id=e.student_id
    JOIN lh_catalog.courses c ON c.id=e.course_id WHERE ($1::uuid IS NULL OR c.instructor_id=$1)
    ORDER BY e.created_at DESC`,
  // Tách phần của từng giảng viên theo tỷ lệ giá gốc của các dòng trong đơn.
  // Tổng theo đơn trước khi ghép để nhiều lần thử thanh toán không nhân đôi doanh thu.
  orders: `
    WITH items AS (
      SELECT i.order_id, string_agg(i.course_title, ', ' ORDER BY i.course_title)
        FILTER (WHERE $1::uuid IS NULL OR c.instructor_id=$1) AS course,
        sum(i.unit_price) FILTER (WHERE c.instructor_id=$1) AS own, sum(i.unit_price) AS total
      FROM lh_orders.order_items i JOIN lh_catalog.courses c ON c.id=i.course_id GROUP BY i.order_id
    ), sales AS (
      SELECT o.id,p.full_name AS name,i.course,o.status,o.created_at AS date,
        coalesce(pay.paid_at,o.created_at) AS "paidAt",o.total,
        CASE WHEN $1::uuid IS NULL THEN 1 ELSE coalesce(i.own::numeric/nullif(i.total,0),0) END AS share,
        coalesce(pay.amount,CASE WHEN o.status IN ('paid','refunded') THEN o.total ELSE 0 END) AS gross,
        coalesce((SELECT sum(r.amount) FROM lh_payments.refunds r JOIN lh_payments.payments t ON t.id=r.payment_id
          WHERE t.order_id=o.id AND r.status='succeeded'),CASE WHEN o.status='refunded' THEN o.total ELSE 0 END) AS refunded
      FROM lh_orders.orders o JOIN lh_users.profiles p ON p.id=o.student_id
      LEFT JOIN items i ON i.order_id=o.id
      LEFT JOIN lh_payments.payments pay ON pay.order_id=o.id AND pay.status='succeeded'
      WHERE $1::uuid IS NULL OR i.own IS NOT NULL
    )
    SELECT id,name,course,status,date,"paidAt",round(total*share) AS price,
      round(gross*share) AS gross,round(refunded*share) AS refunded FROM sales ORDER BY date DESC`,
  outcomes: `SELECT
    (SELECT round(avg(s.score_percent)/10,2) FROM lh_assessment.submissions s
      JOIN lh_assessment.assessments a ON a.id=s.assessment_id JOIN lh_catalog.courses c ON c.id=a.course_id
      WHERE s.submitted_at IS NOT NULL AND ($1::uuid IS NULL OR c.instructor_id=$1)) AS score,
    (SELECT count(*) FROM lh_certificates.certificates cert JOIN lh_enrollment.enrollments e ON e.id=cert.enrollment_id
      JOIN lh_catalog.courses c ON c.id=e.course_id WHERE cert.revoked_at IS NULL
      AND ($1::uuid IS NULL OR c.instructor_id=$1)) AS certificates`,
}

const adminPages = {
  overview: ['accounts','courses','orders'], revenue: ['orders'], students: ['accounts','students'],
  performance: ['students','reviews','outcomes'], users: ['users'], instructors: ['instructors'],
  courses: ['courses'], categories: ['categories'], topics: ['categories','topics'],
  classes: ['classes'], schedule: ['schedule','classes'], certificates: ['certificates'],
  orders: ['orders'], payments: ['payments'], coupons: ['coupons'],
  notifications: ['notifications','recipients'], settings: ['settings'],
}
const teacherPages = {
  overview: ['orders','students','reviews','schedule'], revenue: ['orders'],
  profile: ['profile'], courses: ['courses','topics'], pricing: ['courses'], create: ['topics'],
  curriculum: ['curriculum','courses'], materials: ['curriculum','materials'], students: ['students'],
  classes: ['classes','courses'], schedule: ['schedule','classes'], meeting: ['schedule'],
  assignments: ['assessments','courses'], quizzes: ['assessments','courses'],
  questions: ['assessments','questions'], choices: ['questions','choices'],
  grading: ['grading'], reviews: ['reviews'],
}

export async function readPage(db, role, page, teacher) {
  const pages = role === 'admin' ? adminPages : teacherPages
  if (!Object.hasOwn(pages, page)) return null
  const records = {}
  if (role === 'instructor') {
    records.teachers = (await db.query(`SELECT i.id,p.full_name AS name,a.email FROM lh_users.instructors i
      JOIN lh_users.profiles p USING (id) JOIN lh_auth.accounts a USING (id)
      WHERE a.status='active' AND i.status='approved' ORDER BY p.full_name,i.id`)).rows
    if (!teacher) teacher = records.teachers[0]?.id
    if (!teacher) return { records, teacher: null }
    if (!records.teachers.some(row => row.id === teacher)) return null
  }
  for (const name of pages[page]) {
    const result = scopedQueries[name]
      ? await db.query(scopedQueries[name], [teacher])
      : await db.query(adminQueries[name])
    records[name] = result.rows
  }
  if (records.assessments) {
    records.quizzes = records.assessments.filter(row => row.kind === 'quiz')
    records.assignments = records.assessments.filter(row => row.kind === 'assignment')
    delete records.assessments
  }
  return { teacher, records }
}
