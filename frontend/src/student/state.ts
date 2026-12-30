import { useCallback, useState } from 'react'
import { sessions } from './liveData'

// This state only supports the student preview. No API or grading logic here.
export function usePreview<T>(key: string, initial: T) {
  const storageKey = 'learnhub.student.' + key
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved === null ? initial : JSON.parse(saved) as T
    } catch {
      return initial
    }
  })
  const save = useCallback((next: T) => {
    setValue(next)
    try {
      // Keep edits committed even when a link immediately unmounts the screen.
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // A preview can still run in memory when the browser disables storage.
    }
  }, [storageKey])
  return [value, save] as const
}

export type Booking = 'pending' | 'confirmed' | 'full'
export const bookingLabels = { pending: 'Chờ xác nhận', confirmed: 'Đã giữ chỗ', full: 'Hết chỗ' }
export function useBookings() {
  return usePreview<Record<string, Booking>>('bookings', {
    [sessions[0].id]: 'confirmed', [sessions[2].id]: 'confirmed',
  })
}

export function useProfile() {
  return usePreview('profile', {
    name: 'Nguyễn Minh Anh', email: 'minhanh@example.com', bio: 'Học viên lập trình web',
    picture: '', phone: '',
  })
}

export const initialProgress = [40, 60, 20, 100]
export function useProgress() {
  return usePreview<Record<string, number>>('progress', {})
}
