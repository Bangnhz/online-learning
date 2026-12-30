// Check the Spring Boot DataSource against the real schema in an isolated PGlite database.
import { strict as assert } from 'node:assert'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { localJdbcEnv } from '../database/local-jdbc.mjs'
import { openDatabase } from '../database/store.mjs'

export async function withJdbcService(name, check) {
  const cwd = fileURLToPath(new URL(`../backend/services/${name}-service/target/`, import.meta.url))
  const jars = existsSync(cwd) ? (await readdir(cwd)).filter(file => file.endsWith('.jar')) : []
  assert.equal(jars.length, 1, 'Chạy .\\mvnw.cmd clean verify trong backend trước khi kiểm tra JDBC.')
  const jdk = process.env.JAVA_HOME || join(homedir(), '.jdks', 'corretto-23.0.2')
  const exe = join(jdk, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')

  const db = await openDatabase({ dataDir: 'memory://', fixtures: true })
  let socket, java, closed
  let output = ''
  try {
    socket = await db.startSocket(0)
    const port = Number(socket.getServerConn().split(':').at(-1))
    assert.ok(port > 0, 'Không xác định được cổng JDBC')
    java = spawn(existsSync(exe) ? exe : 'java', [
      '-Xmx192m', '-jar', jars[0], '--server.port=0',
      '--management.endpoint.health.show-details=always',
      ...(name === 'course' ? ['--spring.datasource.hikari.connection-init-sql=SELECT 1 FROM courses LIMIT 1'] : []),
      '--spring.datasource.hikari.connection-timeout=6000',
    ], { cwd, env: { ...process.env, ...localJdbcEnv(port) } })

    closed = once(java, 'close').catch(() => {})
    java.stderr.on('data', data => { output += data })
    const httpPort = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Spring Boot khởi động quá lâu')), 45000)
      timer.unref()
      java.once('error', reject)
      java.once('close', code => reject(new Error(`Java đã dừng với mã ${code}`)))
      java.stdout.on('data', data => {
        output += data
        const match = output.match(/Tomcat started on port (\d+)/)
        if (match && /Started \w+Application/.test(output)) {
          clearTimeout(timer)
          resolve(match[1])
        }
      })
    })
    const healthUrl = `http://127.0.0.1:${httpPort}/actuator/health`
    const response = await fetch(healthUrl, { signal: AbortSignal.timeout(15000) })
    const body = await response.json()
    assert.equal(response.status, 200, JSON.stringify(body))
    assert.equal(body.components?.db?.status, 'UP')
    assert.equal(body.components.db.details.database, 'PostgreSQL')
    await check(`http://127.0.0.1:${httpPort}/api`, db)
  } catch (error) {
    if (output) console.error(output)
    throw error
  } finally {
    try {
      java?.kill()
      await closed
      if (socket) await socket.stop()
    } finally {
      await db.close()
    }
  }
}
