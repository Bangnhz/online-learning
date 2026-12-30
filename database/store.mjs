import { mkdir, readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const demoStudent = '00000000-0000-4000-8000-000000000001'
const localPath = fileURLToPath(new URL('./.local/pgdata', import.meta.url))
const migrations = new URL('./migrations/', import.meta.url)

async function connect(url, dataDir) {
  if (!url) {
    const { PGlite } = await import('@electric-sql/pglite')
    if (dataDir !== 'memory://') await mkdir(dataDir, { recursive: true })
    const db = await PGlite.create(dataDir)
    return {
      kind: 'pglite',
      async startSocket(port) {
        const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
        const socket = new PGLiteSocketServer({ db, host: '127.0.0.1', port, maxConnections: 1 })
        await socket.start()
        return socket
      },
      query: (sql, params) => db.query(sql, params),
      transaction: fn => db.transaction(fn),
      close: () => db.close(),
    }
  }

  const { Pool } = await import('pg')
  const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 6000 })
  pool.on('error', error => console.error('Mất kết nối PostgreSQL', error.code))
  return {
    kind: 'postgresql',
    query: (sql, params) => pool.query(sql, params),
    async transaction(fn) {
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        await client.query('SELECT pg_advisory_xact_lock(87231319)')
        await fn({ query: client.query.bind(client), exec: sql => client.query(sql) })
        await client.query('COMMIT')
      } catch (error) {
        await client.query('ROLLBACK')
        throw error
      } finally {
        client.release()
      }
    },
    close: () => pool.end(),
  }
}

async function seed(tx, courses) {
  if (!Array.isArray(courses) || !courses.length) throw new Error('Thiếu dữ liệu khóa học mẫu')
  await tx.query("INSERT INTO lh_auth.accounts (id, email) VALUES ($1, 'minhanh@example.com')", [demoStudent])
  await tx.query("INSERT INTO lh_auth.account_roles VALUES ($1, 'student')", [demoStudent])
  await tx.query("INSERT INTO lh_users.profiles (id, full_name) VALUES ($1, 'Nguyễn Minh Anh')", [demoStudent])

  const instructors = new Map()
  for (const course of courses) {
    if (!instructors.has(course.instructor)) {
      const { rows: [account] } = await tx.query(
        'INSERT INTO lh_auth.accounts (email) VALUES ($1) RETURNING id',
        [`teacher-${instructors.size + 1}@example.test`],
      )
      await tx.query("INSERT INTO lh_auth.account_roles VALUES ($1, 'instructor')", [account.id])
      await tx.query('INSERT INTO lh_users.profiles (id, full_name) VALUES ($1, $2)', [account.id, course.instructor])
      await tx.query("INSERT INTO lh_users.instructors (id, status) VALUES ($1, 'approved')", [account.id])
      instructors.set(course.instructor, account.id)
    }
    await tx.query('INSERT INTO lh_catalog.categories (name) VALUES ($1) ON CONFLICT DO NOTHING', [course.category])
    await tx.query(`
      INSERT INTO lh_catalog.topics (category_id, name)
      SELECT id, $2 FROM lh_catalog.categories WHERE name = $1 ON CONFLICT DO NOTHING`,
      [course.category, course.topic],
    )
    await tx.query(`
      INSERT INTO lh_catalog.courses
        (id, instructor_id, topic_id, title, description, cover_url, level, list_price, price, badge, status)
      SELECT $1, $2, t.id, $3, $4, $5, $6, $7, $8, $9, 'published'
      FROM lh_catalog.topics t JOIN lh_catalog.categories c ON c.id = t.category_id
      WHERE c.name = $10 AND t.name = $11`,
      [course.id, instructors.get(course.instructor), course.title, course.description, course.image,
        course.level, course.originalPrice, course.price, course.badge, course.category, course.topic],
    )
    await tx.query(`
      INSERT INTO lh_catalog.course_stats (course_id, rating, reviews, students, hours, lessons)
      VALUES ($1, $2, $3, $4, $5, $6)`,
      [course.id, course.rating, course.reviews, course.students, course.hours, course.lessons],
    )
  }
}

// Chỉ nạp fixture khi bộ kiểm thử yêu cầu, không tự tạo tài khoản hoặc khóa học.
export async function openDatabase({ url, dataDir = localPath, courses, fixtures = false } = {}) {
  const db = await connect(url, dataDir)
  try {
    await db.transaction(async tx => {
      await tx.exec(`
        CREATE SCHEMA IF NOT EXISTS lh_meta;
        CREATE TABLE IF NOT EXISTS lh_meta.migrations (
          name text PRIMARY KEY,
          applied_at timestamptz NOT NULL DEFAULT now()
        );
      `)
      const applied = new Set((await tx.query('SELECT name FROM lh_meta.migrations')).rows.map(r => r.name))
      const mark = name => tx.query('INSERT INTO lh_meta.migrations (name) VALUES ($1)', [name])
      const files = (await readdir(migrations)).filter(name => name.endsWith('.sql')).sort()
      for (const file of files) {
        if (applied.has(file)) continue
        await tx.exec(await readFile(new URL(file, migrations), 'utf8'))
        await mark(file)
      }
      if ((fixtures || courses) && !applied.has('seed-v1')) {
        const catalog = courses ?? JSON.parse(await readFile(new URL('../data/courses.json', import.meta.url), 'utf8'))
        await seed(tx, catalog)
        await mark('seed-v1')
      }
    })
    return db
  } catch (error) {
    await db.close()
    throw error
  }
}
