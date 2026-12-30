import { withJdbcService } from './with-jdbc-service.mjs'

await withJdbcService('course', async () => {
  console.log('OK course-service JDBC · schema lh_catalog · bảng courses')
})
