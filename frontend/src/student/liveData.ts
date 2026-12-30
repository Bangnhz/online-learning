export function shiftDay(date: Date, days: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

export function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}

export function clock(date: Date) {
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

export function formatSession(date: Date) {
  return clock(date) + ' · ' + date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

// Relative dates keep the demonstration calendar useful on first launch.
const today = new Date()
function session(courseId: string, slot: number, title: string, offset: number, hour: number,
  minutes: number, taken: number, capacity: number) {
  const start = shiftDay(today, offset)
  start.setHours(hour, 30, 0, 0)
  return { id: courseId + '-0' + slot, courseId, title, start, minutes, taken, capacity }
}

export const sessions = [
  session('react', 1, 'Xây dựng giỏ hàng với React', 1, 19, 90, 24, 30),
  session('python', 1, 'Phân tích dữ liệu bán hàng với Python', 2, 18, 60, 18, 25),
  session('figma', 1, 'Thiết kế ứng dụng di động trên Figma', 3, 20, 90, 36, 40),
  session('react', 2, 'Xây dựng giỏ hàng với React', 4, 9, 90, 12, 30),
  session('python', 2, 'Phân tích dữ liệu bán hàng với Python', 6, 14, 60, 25, 25),
  session('figma', 2, 'Thiết kế ứng dụng di động trên Figma', 9, 19, 90, 15, 40),
]

export type Session = typeof sessions[number]
