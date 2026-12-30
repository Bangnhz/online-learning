// Run after Maven verify. The test uses temporary loopback ports and no database.
import { strict as assert } from 'node:assert'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('./', import.meta.url))
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java') : 'java'
const routes = {
  'auth-service': ['auth'],
  'user-service': ['users'],
  'course-service': ['courses'],
  'cart-service': ['cart', 'wishlist'],
  'order-service': ['orders'],
  'payment-service': ['payments'],
  'enrollment-service': ['enrollments'],
  'learning-service': ['learning'],
  'live-class-service': ['live-classes'],
  'assessment-service': ['assessments'],
  'certificate-service': ['certificates'],
  'notification-service': ['notifications'],
  'analytics-service': ['analytics'],
}

async function checkApp(folder, extra, check = async () => {}) {
  const target = join(root, folder, 'target')
  const jars = (await readdir(target)).filter(file => file.endsWith('.jar'))
  assert.equal(jars.length, 1, 'Run Maven clean verify first')
  const processHandle = spawn(java, [
    '-Xmx160m', '-jar', jars[0], '--server.port=0',
    '--spring.profiles.active=smoke', '--spring.output.ansi.enabled=never',
  ], { cwd: target, env: { ...process.env, ...extra } })
  const closed = once(processHandle, 'close')
  let output = ''
  try {
    const port = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Startup timeout.')), 60000)
      timeout.unref()
      processHandle.once('error', reject)
      processHandle.once('close', code => reject(new Error('Java exited: ' + code)))
      processHandle.stderr.on('data', data => { output += data })
      processHandle.stdout.on('data', data => {
        output += data
        const port = output.match(/Tomcat started on port (\d+)/)
        if (port && output.includes('Started ')) {
          clearTimeout(timeout)
          resolve(port[1])
        }
      })
    })
    const url = 'http://127.0.0.1:' + port
    const res = await fetch(url + '/actuator/health', {signal: AbortSignal.timeout(15000)})
    assert.equal(res.status, 200)
    assert.equal((await res.json()).status, 'UP')
    await check(url)
    console.log('OK', folder)
  } catch (error) {
    console.error(output)
    throw error
  } finally {
    processHandle.kill()
    await closed.catch(() => {})
  }
}

// Each mock upstream responds with its own service name and received path.
const mockServers = []
const gatewayEnv = {}
try {
  for (const name of Object.keys(routes)) {
    const mock = createServer((req, res) => res.end(name + ' ' + req.url))
    mockServers.push(mock)
    mock.listen(0, '127.0.0.1')
    await once(mock, 'listening')
    gatewayEnv[name.toUpperCase().replaceAll('-', '_') + '_URL'] = 'http://127.0.0.1:' + mock.address().port
  }
  await checkApp('api-gateway', gatewayEnv, async url => {
    for (const [name, paths] of Object.entries(routes)) {
      for (const path of paths) {
        for (const suffix of ['', '/demo']) {
          const request = '/api/' + path + suffix
          const res = await fetch(url + request, {signal: AbortSignal.timeout(10000)})
          assert.equal(await res.text(), name + ' ' + request)
        }
      }
    }
  })
} finally {
  for (const mock of mockServers) mock.close()
}

const queue = Object.keys(routes)
async function checkServices() {
  while (queue.length) await checkApp('services/' + queue.shift())
}
await Promise.all([checkServices(), checkServices()])
