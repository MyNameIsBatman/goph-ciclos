import { offsetFrom } from './time'

export const SHIFTS = ['Manhã', 'Tarde', 'Noite', 'Madrugada'] as const
export const TAGS = ['CP', 'SP'] as const

export type Stop = { id: string; name: string; start: string; end: string }

/** `entry`/`exit` nulos significam "desde o início" e "até o fim" do ciclo. */
export type Person = {
  nick: string
  tag: (typeof TAGS)[number] | null
  entry: string | null
  exit: string | null
  overrides: Record<string, boolean>
}

export type Details = {
  date: string
  shift: (typeof SHIFTS)[number]
  number: string
  code: string
  start: string
  end: string
}

export type Cycle = Details & {
  supervisor: string | null
  assistant: string | null
  route: Stop[]
  people: Person[]
}

export const sameNick = (a: string | null, b: string | null) =>
  a !== null && b !== null && a.toLowerCase() === b.toLowerCase()

const stopSpan = (cycle: Cycle, stop: Stop) => ({
  from: offsetFrom(cycle.start, stop.start),
  to: offsetFrom(cycle.start, stop.end),
})

export const wasThere = (cycle: Cycle, person: Person, stop: Stop) => {
  const { from, to } = stopSpan(cycle, stop)
  const entry = person.entry ? offsetFrom(cycle.start, person.entry) : -Infinity
  const exit = person.exit ? offsetFrom(cycle.start, person.exit) : Infinity
  return entry < exit && entry < to && exit > from
}

export const isPresent = (cycle: Cycle, person: Person, stop: Stop) =>
  person.overrides[stop.id] ?? wasThere(cycle, person, stop)

/** Supervisor primeiro, depois o auxiliar, depois os demais por ordem de chegada. */
export const getPeople = (cycle: Cycle): Person[] => {
  const rank = ({ nick }: Person) =>
    sameNick(nick, cycle.supervisor) ? 0 : sameNick(nick, cycle.assistant) ? 1 : 2
  return cycle.people.toSorted((a, b) => rank(a) - rank(b))
}

export const getMissingFields = (cycle: Cycle): string[] =>
  [
    !cycle.number && 'Ciclo',
    !cycle.code && 'Código',
    !cycle.supervisor && 'Supervisor',
    !cycle.assistant && 'Auxiliar',
    cycle.route.length === 0 && 'Rota',
  ].filter((label) => label !== false)

export const getTimeProblems = (cycle: Cycle): string[] => {
  const cycleEnd = offsetFrom(cycle.start, cycle.end)
  if (cycleEnd <= 0) return ['O ciclo termina antes de começar.']

  return cycle.route.flatMap((stop, index) => {
    const { from, to } = stopSpan(cycle, stop)
    if (to <= from) return [`${stop.name} termina antes de começar.`]
    if (from < 0 || to > cycleEnd) return [`${stop.name} está fora do horário do ciclo.`]
    if (index > 0 && from < stopSpan(cycle, cycle.route[index - 1]).to) {
      return [`${stop.name} começa antes de a aliada anterior terminar.`]
    }
    return []
  })
}

const formatTime = (time: string) => time.replace(':', 'h')

export const buildMessage = (cycle: Cycle): string => {
  const attendance = getPeople(cycle).flatMap((person) => {
    const attended = cycle.route.filter((stop) => isPresent(cycle, person, stop))
    if (attended.length === 0) return []
    const tag = person.tag ? ` [${person.tag}]` : ''
    const names = attended.map(({ name }) => name).join('/')
    return [`Nick: ${person.nick}${tag}\nAliadas visitadas: ${names}`]
  })

  const schedule = cycle.route.map(
    ({ name, start, end }) => `${formatTime(start)} até ${formatTime(end)} | Aliada ${name}`,
  )

  return [
    'LISTA DE PRESENÇA',
    [
      `Data: ${cycle.date.split('-').reverse().join('/')}`,
      `Turno: ${cycle.shift}`,
      `Ciclo: ${cycle.number}`,
      `Código: ${cycle.code}`,
      `Horário de início: ${formatTime(cycle.start)}`,
      `Horário de término: ${formatTime(cycle.end)}`,
      `Supervisor de Ciclo: ${cycle.supervisor ?? ''}`,
      `Auxiliar de Ciclo: ${cycle.assistant ?? ''}`,
    ].join('\n'),
    'Funcionários presentes:',
    ...attendance,
    'Aliadas visitadas:',
    schedule.join('\n'),
  ].join('\n\n')
}
