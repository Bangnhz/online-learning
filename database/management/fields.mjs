export class RequestError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export function requireRow(result) {
  if (!result.rows.length) throw new RequestError('Không tìm thấy bản ghi trong phạm vi đã chọn.', 404)
  return result.rows[0]
}

export function unsupported() {
  throw new RequestError('Thao tác này không được hỗ trợ.', 405)
}

export function text(value, optional = false) {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (optional && (value == null || typeof value === 'string')) return null
  throw new RequestError('Vui lòng nhập đầy đủ các trường bắt buộc.')
}

export function email(value) {
  const address = text(value).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new RequestError('Email không hợp lệ.')
  return address
}

export function number(value, min = 0, max = 2147483647) {
  if (!/^\d+$/.test(String(value)) || +value < min || +value > max) throw new RequestError('Giá trị số không hợp lệ.')
  return Number(value)
}

export function flag(value) {
  if (!['true','false',true,false].includes(value)) throw new RequestError('Cần chọn một giá trị.')
  return String(value) === 'true'
}

export function link(value, required = false) {
  const url = text(value, !required)
  if (url && !/^(https?:\/\/[^\s/]+|\/(?![\/\\]))/i.test(url)) {
    throw new RequestError('Nhập địa chỉ HTTP, HTTPS hoặc đường dẫn bắt đầu bằng /.')
  }
  return url
}

export function interval(v) {
  const start = Date.parse(v.startsAt)
  const end = Date.parse(v.endsAt)
  if (!(end > start)) throw new RequestError('Thời điểm kết thúc phải sau thời điểm bắt đầu.')
  return [new Date(start).toISOString(), new Date(end).toISOString()]
}
