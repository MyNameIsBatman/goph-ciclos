import type { Details } from './cycle'
import { addMinutes, pad } from './time'

export const currentTime = (now = new Date()) => `${pad(now.getHours())}:${pad(now.getMinutes())}`

const shiftAt = (hour: number): Details['shift'] => {
  if (hour < 6) return 'Madrugada'
  if (hour < 12) return 'Manhã'
  return hour < 18 ? 'Tarde' : 'Noite'
}

export const defaultDetails = (now = new Date()): Details => {
  const start = `${pad(now.getHours())}:00`
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    shift: shiftAt(now.getHours()),
    number: '',
    code: '',
    start,
    end: addMinutes(start, 60),
  }
}
