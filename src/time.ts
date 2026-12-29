const DAY = 24 * 60

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export const pad = (value: number) => String(value).padStart(2, '0')

export const addMinutes = (time: string, minutes: number) => {
  const total = (toMinutes(time) + minutes + DAY) % DAY
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

/** Minutos desde o início; negativo para antes dele. Suporta ciclos que cruzam a meia-noite. */
export const offsetFrom = (start: string, time: string) => {
  const offset = (toMinutes(time) - toMinutes(start) + DAY) % DAY
  return offset > DAY / 2 ? offset - DAY : offset
}
