import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { localJdbcEnv } from '../database/local-jdbc.mjs'

const name = process.argv[2]?.replace(/-service$/,'')
const services = readdirSync('backend/services',{withFileTypes:true})
  .filter(entry=>entry.isDirectory() && entry.name.endsWith('-service'))
  .map(entry=>entry.name.slice(0,-8))
const gateway = name==='api-gateway'
if(!gateway && !services.includes(name)){
  console.error('Chọn một module: api-gateway, '+services.join(', '))
  process.exit(1)
}
const target = join('backend',gateway?'api-gateway':'services/'+name+'-service','target')
const jars = existsSync(target) ? readdirSync(target).filter(file => file.endsWith('.jar')) : []
if (jars.length !== 1) throw new Error('Cần một JAR cho module. Chạy Maven clean verify theo backend/README.md.')
const env={...process.env}
delete env.DATABASE_URL
if(!gateway && process.argv.includes('--local')){
  Object.assign(env, localJdbcEnv())
}
if(!gateway && env.DB_JDBC_URL){
  env.SPRING_PROFILES_ACTIVE='postgres'
}
if(gateway) {
  delete env.DB_PASSWORD
  delete env.DB_USER
  delete env.DB_JDBC_URL
}
const jdk=env.JAVA_HOME || join(homedir(),'.jdks','corretto-23.0.2')
const executable=join(jdk,'bin',process.platform==='win32'?'java.exe':'java')
const child=spawn(existsSync(executable)?executable:'java',['-jar',jars[0]],{cwd:target,env,stdio:'inherit'})
child.on('error',()=>{console.error('Cần Java 21+ trong PATH hoặc JAVA_HOME.');process.exitCode=1})
child.on('exit',code=>process.exitCode=code??0)
