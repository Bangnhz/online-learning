import { once } from 'node:events'
import { createServer } from 'node:http'
import { respond } from './api.mjs'
import { localJdbcPort } from './local-jdbc.mjs'
import { openDatabase } from './store.mjs'

// Giữ cổng trước khi mở PGlite để không khởi động hai lần với cùng thư mục.
const port = Number(process.env.API_PORT ?? 4318)
const server = createServer((req, res) => respond(req, res, ready))
server.listen(port, '127.0.0.1')
await once(server, 'listening')
const ready = openDatabase({ url: process.env.DATABASE_URL })

let stopping = false
let jdbc
async function stop() {
  if (stopping) return
  stopping = true
  await new Promise(resolve => server.close(resolve))
  if (jdbc) await jdbc.stop()
  const db = await ready.catch(() => null)
  if (db) await db.close()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)

try {
  const db = await ready
  if (db.startSocket && process.argv.includes('--jdbc')) {
    jdbc = await db.startSocket(localJdbcPort)
    console.log(`PGlite JDBC 127.0.0.1:${localJdbcPort} · chỉ dùng cho một service trong môi trường học tập`)
  }
  console.log(`LearnHub (${db.kind}) http://127.0.0.1:${port}/api/health`)
} catch (error) {
  console.error('Không khởi động được cơ sở dữ liệu', error.code ?? '', error.message)
  process.exitCode = 1
  await stop()
}
