import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { localJdbcEnv } from '../database/local-jdbc.mjs'
import { openDatabase } from '../database/store.mjs'

// Run the JPA tests against the project's migrations in a disposable database.
const db = await openDatabase({ dataDir: 'memory://', fixtures: true })
let socket
try {
  socket = await db.startSocket(0)
  const port = Number(socket.getServerConn().split(':').at(-1))
  if (!(port > 0)) throw new Error('Không xác định được cổng JDBC')

  const env = { ...process.env, ...localJdbcEnv(port) }
  const localJdk = join(homedir(), '.jdks', 'corretto-23.0.2')
  if (!env.JAVA_HOME && existsSync(localJdk)) env.JAVA_HOME = localJdk

  const windows = process.platform === 'win32'
  const wrapper = windows ? ['/d', '/c', 'mvnw.cmd'] : ['mvnw']
  // PGlite accepts one JDBC connection at a time. Run the service modules sequentially.
  const maven = spawn(windows ? 'cmd.exe' : 'sh', [
    ...wrapper, '-B', '-ntp', '-fae', '-Dtest=*EntityIT', '-Dsurefire.failIfNoSpecifiedTests=false', 'test',
  ], { cwd: new URL('../backend/', import.meta.url), env, stdio: 'inherit' })
  const [code] = await once(maven, 'close')
  process.exitCode = code ?? 1
} finally {
  await socket?.stop()
  await db.close()
}
