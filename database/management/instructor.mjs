import { randomUUID } from 'node:crypto'
import { RequestError, flag, interval, link, number, requireRow, text, unsupported } from './fields.mjs'

// Khóa bản ghi thuộc giảng viên trước khi sửa và kiểm tra cả liên kết do form gửi tới.
const owned = {
  courses: 'SELECT id,status FROM lh_catalog.courses WHERE id=$1 AND instructor_id=$2',
  classes: 'SELECT id FROM lh_live.classes WHERE id=$1 AND instructor_id=$2',
  schedule: `SELECT s.id FROM lh_live.sessions s JOIN lh_live.classes l ON l.id=s.class_id
    WHERE s.id=$1 AND l.instructor_id=$2`,
  curriculum: `SELECT l.id FROM lh_catalog.lessons l JOIN lh_catalog.sections s ON s.id=l.section_id
    JOIN lh_catalog.courses c ON c.id=s.course_id WHERE l.id=$1 AND c.instructor_id=$2`,
  materials: `SELECT m.id FROM lh_catalog.materials m JOIN lh_catalog.lessons l ON m.lesson_id=l.id
    JOIN lh_catalog.sections s ON s.id=l.section_id JOIN lh_catalog.courses c ON c.id=s.course_id
    WHERE m.id=$1 AND c.instructor_id=$2`,
  assessments: `SELECT a.id,a.kind FROM lh_assessment.assessments a JOIN lh_catalog.courses c ON c.id=a.course_id
    WHERE a.id=$1 AND c.instructor_id=$2`,
  questions: `SELECT q.id FROM lh_assessment.questions q JOIN lh_assessment.assessments a ON a.id=q.assessment_id
    JOIN lh_catalog.courses c ON c.id=a.course_id WHERE q.id=$1 AND c.instructor_id=$2 AND a.kind='quiz'`,
  choices: `SELECT x.id FROM lh_assessment.choices x JOIN lh_assessment.questions q ON q.id=x.question_id
    JOIN lh_assessment.assessments a ON a.id=q.assessment_id JOIN lh_catalog.courses c ON c.id=a.course_id
    WHERE x.id=$1 AND c.instructor_id=$2 AND a.kind='quiz'`,
  grading: `SELECT s.id FROM lh_assessment.submissions s JOIN lh_assessment.assessments a ON a.id=s.assessment_id
    JOIN lh_catalog.courses c ON c.id=a.course_id WHERE s.id=$1 AND c.instructor_id=$2 AND s.submitted_at IS NOT NULL`,
}

const tables = {
  classes: 'lh_live.classes', schedule: 'lh_live.sessions', curriculum: 'lh_catalog.lessons',
  materials: 'lh_catalog.materials', assignments: 'lh_assessment.assessments', quizzes: 'lh_assessment.assessments',
  questions: 'lh_assessment.questions', choices: 'lh_assessment.choices',
}

async function addLesson(tx, course, v) {
  const chapter = text(v.chapter)
  const existing = await tx.query(`SELECT id FROM lh_catalog.sections WHERE course_id=$1 AND title=$2
    ORDER BY position LIMIT 1`, [course,chapter])
  const section = existing.rows[0] ?? requireRow(await tx.query(`INSERT INTO lh_catalog.sections (course_id,title,position)
    SELECT $1,$2,coalesce(max(position),0)+1 FROM lh_catalog.sections WHERE course_id=$1 RETURNING id`,[course,chapter]))
  await tx.query(`INSERT INTO lh_catalog.lessons (section_id,title,video_url,content,position,is_preview)
    SELECT $1,$2,$3,$4,coalesce(max(position),0)+1,$5 FROM lh_catalog.lessons WHERE section_id=$1`,
    [section.id,text(v.lesson ?? v.name),link(v.video),text(v.content,true),flag(v.preview ?? false)])
}

export async function writeInstructor(tx, { page, id, values: v, deleting }, teacher) {
  const own = async (type, key) => requireRow(await tx.query(owned[type] + ' FOR UPDATE', [key,teacher]))
  const kind = page === 'quizzes' ? 'quiz' : page === 'assignments' ? 'assignment' : null
  if (id && Object.hasOwn(tables,page)) {
    const item = await own(kind ? 'assessments' : page,id)
    if (kind && item.kind !== kind) throw new RequestError('Sai loại đề bài.')
    if (deleting) return tx.query(`DELETE FROM ${tables[page]} WHERE id=$1`, [id])
  } else if (deleting) unsupported()

  switch (page) {
    case 'profile':
      if (id !== teacher) unsupported()
      return tx.query('UPDATE lh_users.profiles SET full_name=$2,headline=$3,bio=$4 WHERE id=$1',
        [teacher,text(v.name),text(v.title,true),text(v.description,true)])
    case 'create': {
      if (id || !['draft','pending'].includes(v.status)) unsupported()
      const course = randomUUID()
      const listPrice = number(v.listPrice)
      await tx.query(`INSERT INTO lh_catalog.courses
        (id,instructor_id,topic_id,title,description,cover_url,level,list_price,price,status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [course,teacher,number(v.topicId,1),text(v.name),text(v.description,true) || '',link(v.image,true),
          text(v.level),listPrice,number(v.price,0,listPrice),v.status])
      return addLesson(tx,course,v)
    }
    case 'courses': {
      if (!id) unsupported()
      const current = await own('courses',id)
      if (![current.status,'draft','pending'].includes(v.status)) throw new RequestError('Trạng thái không hợp lệ.')
      return tx.query(`UPDATE lh_catalog.courses SET topic_id=$2,title=$3,description=$4,cover_url=$5,level=$6,status=$7
        WHERE id=$1`,[id,number(v.topicId,1),text(v.name),text(v.description,true) || '',link(v.image,true),text(v.level),v.status])
    }
    case 'pricing': {
      if (!id) unsupported()
      await own('courses',id)
      const list = number(v.listPrice)
      return tx.query('UPDATE lh_catalog.courses SET list_price=$2,price=$3 WHERE id=$1',[id,list,number(v.price,0,list)])
    }
    case 'curriculum':
      if (id) return tx.query('UPDATE lh_catalog.lessons SET title=$2,video_url=$3,content=$4,is_preview=$5 WHERE id=$1',
        [id,text(v.name),link(v.video),text(v.content,true),flag(v.preview)])
      await own('courses',text(v.courseId))
      return addLesson(tx,v.courseId,v)
    case 'materials':
      if (id) return tx.query('UPDATE lh_catalog.materials SET title=$2,file_url=$3 WHERE id=$1',[id,text(v.name),link(v.link,true)])
      await own('curriculum',text(v.lessonId))
      return tx.query('INSERT INTO lh_catalog.materials (lesson_id,title,file_url) VALUES ($1,$2,$3)',
        [v.lessonId,text(v.name),link(v.link,true)])
    case 'classes': {
      const fields = [text(v.name),number(v.seats,1),text(v.status)]
      if (id) {
        const { rows } = await tx.query("SELECT count(*) AS count FROM lh_live.registrations WHERE class_id=$1 AND status='confirmed'",[id])
        if (fields[1] < +rows[0].count) throw new RequestError('Số chỗ ít hơn số học viên đã đăng ký.')
        return tx.query('UPDATE lh_live.classes SET title=$1,capacity=$2,status=$3 WHERE id=$4',[...fields,id])
      }
      if (v.courseId) await own('courses',text(v.courseId))
      return tx.query('INSERT INTO lh_live.classes (title,capacity,status,instructor_id,course_id) VALUES ($1,$2,$3,$4,$5)',
        [...fields,teacher,v.courseId || null])
    }
    case 'schedule': {
      const fields = [...interval(v),link(v.link),text(v.status)]
      if (id) return tx.query('UPDATE lh_live.sessions SET starts_at=$1,ends_at=$2,meeting_url=$3,status=$4 WHERE id=$5',
        [...fields,id])
      await own('classes',text(v.classId))
      return tx.query('INSERT INTO lh_live.sessions (starts_at,ends_at,meeting_url,status,class_id) VALUES ($1,$2,$3,$4,$5)',
        [...fields,v.classId])
    }
    case 'assignments':
    case 'quizzes': {
      const fields = [text(v.name),text(v.content,true),v.deadline || null,v.minutes ? number(v.minutes,1) : null]
      if (id) return tx.query('UPDATE lh_assessment.assessments SET title=$1,instructions=$2,deadline=$3,duration_minutes=$4 WHERE id=$5',
        [...fields,id])
      await own('courses',text(v.courseId))
      return tx.query(`INSERT INTO lh_assessment.assessments (title,instructions,deadline,duration_minutes,course_id,kind)
        VALUES ($1,$2,$3,$4,$5,$6)`,[...fields,v.courseId,kind])
    }
    case 'questions':
      if (id) return tx.query('UPDATE lh_assessment.questions SET prompt=$2,position=$3 WHERE id=$1',
        [id,text(v.name),number(v.position,1)])
      if ((await own('assessments',text(v.assessmentId))).kind !== 'quiz') throw new RequestError('Chọn đề trắc nghiệm.')
      return tx.query('INSERT INTO lh_assessment.questions (assessment_id,prompt,position) VALUES ($1,$2,$3)',
        [v.assessmentId,text(v.name),number(v.position,1)])
    case 'choices':
      if (id) return tx.query('UPDATE lh_assessment.choices SET label=$2,is_correct=$3 WHERE id=$1',[id,text(v.name),flag(v.correct)])
      await own('questions',text(v.questionId))
      return tx.query('INSERT INTO lh_assessment.choices (question_id,label,is_correct) VALUES ($1,$2,$3)',
        [v.questionId,text(v.name),flag(v.correct)])
    case 'grading':
      if (!id) unsupported()
      await own('grading',id)
      if (!/^\d+(\.\d{1,3})?$/.test(String(v.score)) || Number(v.score)>10) throw new RequestError('Điểm phải từ 0 đến 10.')
      return tx.query('UPDATE lh_assessment.submissions SET score_percent=$2,feedback=$3 WHERE id=$1',
        [id,Number(v.score)*10,text(v.note,true)])
    case 'reviews': {
      if (!id) unsupported()
      const [course,student] = id.split(':')
      await own('courses',course)
      return requireRow(await tx.query(`UPDATE lh_catalog.reviews SET instructor_reply=$3
        WHERE course_id=$1 AND student_id=$2 RETURNING course_id`, [course,student,text(v.note,true)]))
    }
    default: unsupported()
  }
}
