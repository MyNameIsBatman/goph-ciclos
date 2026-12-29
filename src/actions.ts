import type { ALLIES } from './allies'
import { sameNick, wasThere, type Cycle, type Details, type Person, type Stop } from './cycle'
import { addMinutes, offsetFrom } from './time'

const STOP_MINUTES = 15

/** `now` é a hora local em que a pessoa foi adicionada. */
export type Action =
  | { type: 'reset'; details: Details }
  | { type: 'setDetails'; changes: Partial<Details> }
  | { type: 'setRole'; role: 'supervisor' | 'assistant'; nick: string | null }
  | { type: 'addPerson'; nick: string; now: string }
  | { type: 'updatePerson'; nick: string; changes: Partial<Pick<Person, 'entry' | 'exit' | 'tag'>> }
  | { type: 'setPresence'; nick: string; stopId: string; present: boolean }
  | { type: 'removePerson'; nick: string }
  | { type: 'addStop'; name: (typeof ALLIES)[number] }
  | { type: 'updateStop'; stopId: string; changes: Partial<Pick<Stop, 'start' | 'end'>> }
  | { type: 'removeStop'; stopId: string }

export const createCycle = (details: Details): Cycle => ({
  ...details,
  supervisor: null,
  assistant: null,
  route: [],
  people: [],
})

/** Fora do horário do ciclo (montado antes ou registrado depois), conta desde o início. */
const entryAt = (cycle: Cycle, now: string) => {
  const offset = offsetFrom(cycle.start, now)
  return offset > 0 && offset < offsetFrom(cycle.start, cycle.end) ? now : null
}

const withPerson = (cycle: Cycle, nick: string, entry: string | null): Cycle => {
  if (cycle.people.some((person) => sameNick(person.nick, nick))) return cycle
  const person = { nick, tag: null, entry, exit: null, overrides: {} }
  return { ...cycle, people: [...cycle.people, person] }
}

const changePerson = (cycle: Cycle, nick: string, change: (person: Person) => Person): Cycle => ({
  ...cycle,
  people: cycle.people.map((person) => (sameNick(person.nick, nick) ? change(person) : person)),
})

/** Mudar o início leva junto o fim e a rota; entradas e saídas registradas não mudam. */
const moveStart = (cycle: Cycle, start: string): Cycle => {
  const delta = offsetFrom(cycle.start, start)
  return {
    ...cycle,
    start,
    end: addMinutes(cycle.end, delta),
    route: cycle.route.map((stop) => ({
      ...stop,
      start: addMinutes(stop.start, delta),
      end: addMinutes(stop.end, delta),
    })),
  }
}

export const act = (cycle: Cycle, action: Action): Cycle => {
  switch (action.type) {
    case 'reset':
      return createCycle(action.details)

    case 'setDetails': {
      const { start, ...changes } = action.changes
      return { ...(start ? moveStart(cycle, start) : cycle), ...changes }
    }

    case 'setRole': {
      const next = action.nick === null ? cycle : withPerson(cycle, action.nick, null)
      return { ...next, [action.role]: action.nick }
    }

    case 'addPerson':
      return withPerson(cycle, action.nick, entryAt(cycle, action.now))

    case 'updatePerson':
      return changePerson(cycle, action.nick, (person) => ({ ...person, ...action.changes }))

    case 'setPresence': {
      const stop = cycle.route.find(({ id }) => id === action.stopId)
      if (!stop) return cycle
      return changePerson(cycle, action.nick, (person) => {
        const { [stop.id]: _, ...overrides } = person.overrides
        if (action.present !== wasThere(cycle, person, stop)) overrides[stop.id] = action.present
        return { ...person, overrides }
      })
    }

    case 'removePerson':
      return { ...cycle, people: cycle.people.filter(({ nick }) => !sameNick(nick, action.nick)) }

    case 'addStop': {
      const start = cycle.route.at(-1)?.end ?? cycle.start
      const stop = {
        id: crypto.randomUUID(),
        name: action.name,
        start,
        end: addMinutes(start, STOP_MINUTES),
      }
      return { ...cycle, route: [...cycle.route, stop] }
    }

    case 'updateStop':
      return {
        ...cycle,
        route: cycle.route.map((stop) =>
          stop.id === action.stopId ? { ...stop, ...action.changes } : stop,
        ),
      }

    case 'removeStop':
      return { ...cycle, route: cycle.route.filter(({ id }) => id !== action.stopId) }
  }
}
