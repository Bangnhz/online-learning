export const localJdbcPort = 55438

// The PGlite socket is a loopback-only development tool. This value satisfies
// the JDBC handshake and does not protect access to the socket.
export function localJdbcEnv(port = localJdbcPort) {
  return {
    SPRING_PROFILES_ACTIVE: 'postgres',
    DB_JDBC_URL: `jdbc:postgresql://127.0.0.1:${port}/postgres?sslmode=disable&preferQueryMode=simple`,
    DB_USER: 'postgres',
    DB_PASSWORD: 'postgres',
    SPRING_DATASOURCE_HIKARI_MAXIMUM_POOL_SIZE: '1',
  }
}
