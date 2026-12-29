import { describe, expect, it } from 'vitest'
import { act, createCycle, type Action } from './actions'
import type { ALLIES } from './allies'
import { buildMessage, getMissingFields, getPeople, getTimeProblems, isPresent, type Cycle, type Details } from './cycle'

const DETAILS: Details = {
  date: '2026-12-28',
  shift: 'Manhã',
  number: '02',
  code: '01',
  start: '11:00',
  end: '12:00',
}

const run = (cycle: Cycle, ...actions: Action[]) => actions.reduce(act, cycle)

const add = (nick: string, now: string): Action => ({ type: 'addPerson', nick, now })
const stop = (name: (typeof ALLIES)[number]): Action => ({ type: 'addStop', name })
const role = (name: 'supervisor' | 'assistant', nick: string | null): Action => ({
  type: 'setRole',
  role: name,
  nick,
})
const ROUTE = [stop('PHS'), stop('RHC'), stop('RCC'), stop('DPH')]

/** Ciclo das 11h às 12h com supervisor "Super", auxiliar "Aux" e quatro aliadas. */
const ready = () =>
  run(createCycle(DETAILS), role('supervisor', 'Super'), role('assistant', 'Aux'), ...ROUTE)

const visited = (cycle: Cycle, nick: string) => {
  const person = cycle.people.find((item) => item.nick === nick)!
  return cycle.route
    .filter((item) => isPresent(cycle, person, item))
    .map(({ name }) => name)
    .join('/')
}

const slots = (cycle: Cycle) => cycle.route.map(({ name, start, end }) => `${name} ${start}-${end}`)

describe('mensagem', () => {
  it('segue o modelo da lista de presença', () => {
    const cycle = run(
      createCycle(DETAILS),
      role('supervisor', ':rodsel'),
      role('assistant', ':rodsel'),
      ...ROUTE,
      add('.Acosta', '11:00'),
      { type: 'updatePerson', nick: '.Acosta', changes: { exit: '11:45', tag: 'CP' } },
      add('Joilsonn', '11:15'),
    )

    expect(buildMessage(cycle)).toBe(`LISTA DE PRESENÇA

Data: 28/12/2026
Turno: Manhã
Ciclo: 02
Código: 01
Horário de início: 11h00
Horário de término: 12h00
Supervisor de Ciclo: :rodsel
Auxiliar de Ciclo: :rodsel

Funcionários presentes:

Nick: :rodsel
Aliadas visitadas: PHS/RHC/RCC/DPH

Nick: .Acosta [CP]
Aliadas visitadas: PHS/RHC/RCC

Nick: Joilsonn
Aliadas visitadas: RHC/RCC/DPH

Aliadas visitadas:

11h00 até 11h15 | Aliada PHS
11h15 até 11h30 | Aliada RHC
11h30 até 11h45 | Aliada RCC
11h45 até 12h00 | Aliada DPH`)
  })

  it('omite quem não esteve em nenhuma aliada', () => {
    const cycle = run(ready(), add('Nick', '11:10'), {
      type: 'updatePerson',
      nick: 'Nick',
      changes: { entry: '12:00' },
    })
    expect(buildMessage(cycle)).not.toContain('Nick: Nick')
  })

  it('aponta o que falta preencher', () => {
    expect(getMissingFields(createCycle({ ...DETAILS, code: '' }))).toEqual([
      'Código',
      'Supervisor',
      'Auxiliar',
      'Rota',
    ])
    expect(getMissingFields(ready())).toEqual([])
  })
})

describe('supervisor e auxiliar', () => {
  it('entram na lista e aparecem primeiro, em qualquer ordem de preenchimento', () => {
    const cycle = run(createCycle(DETAILS), add('Nick', '10:50'), role('assistant', 'Aux'), role('supervisor', 'Super'))
    expect(getPeople(cycle).map(({ nick }) => nick)).toEqual(['Super', 'Aux', 'Nick'])
  })

  it('contam desde o início, mesmo definidos com o ciclo em andamento', () => {
    const cycle = run(createCycle(DETAILS), ...ROUTE, add('Nick', '11:40'), role('supervisor', 'Super'))
    expect(visited(cycle, 'Super')).toBe('PHS/RHC/RCC/DPH')
  })

  it('quem sai da função continua como participante', () => {
    const cycle = run(ready(), role('supervisor', 'Novo'), role('assistant', null))
    expect(cycle).toMatchObject({ supervisor: 'Novo', assistant: null })
    expect(cycle.people.map(({ nick }) => nick)).toEqual(['Super', 'Aux', 'Novo'])
  })
})

describe('presença', () => {
  it('registra a entrada só quando o ciclo está acontecendo', () => {
    const cycle = run(ready(), add('Antes', '10:50'), add('Durante', '11:20'), add('Depois', '21:00'))
    const entries = cycle.people.slice(2).map(({ nick, entry }) => [nick, entry])
    expect(entries).toEqual([['Antes', null], ['Durante', '11:20'], ['Depois', null]])
    expect(visited(cycle, 'Durante')).toBe('RHC/RCC/DPH')
  })

  it('adicionar de novo não duplica nem apaga o que foi registrado', () => {
    const cycle = run(ready(), add('Nick', '11:20'))
    expect(run(cycle, add('NICK', '11:40')).people).toEqual(cycle.people)
  })

  it('remover tira só aquela pessoa', () => {
    const cycle = run(ready(), add('Nick', '11:20'), { type: 'removePerson', nick: 'nick' })
    expect(cycle.people.map(({ nick }) => nick)).toEqual(['Super', 'Aux'])
  })

  it('a correção manual prevalece e pode ser desfeita', () => {
    const cycle = run(ready(), add('Nick', '11:20'))
    const set = (present: boolean): Action => ({
      type: 'setPresence',
      nick: 'Nick',
      stopId: cycle.route[0].id,
      present,
    })
    const corrected = run(cycle, set(true))
    expect(visited(corrected, 'Nick')).toBe('PHS/RHC/RCC/DPH')
    expect(run(corrected, set(false))).toEqual(cycle)
  })

  it('funciona quando o ciclo cruza a meia-noite', () => {
    const cycle = run(ready(), { type: 'setDetails', changes: { start: '23:30' } }, add('Nick', '00:05'))
    expect(cycle.end).toBe('00:30')
    expect(getTimeProblems(cycle)).toEqual([])
    expect(visited(cycle, 'Nick')).toBe('RCC/DPH')
  })
})

describe('rota', () => {
  it('cada aliada começa quando a anterior termina', () => {
    expect(slots(ready())).toEqual(['PHS 11:00-11:15', 'RHC 11:15-11:30', 'RCC 11:30-11:45', 'DPH 11:45-12:00'])
  })

  it('mudar o início do ciclo leva junto o fim e a rota', () => {
    const cycle = run(ready(), { type: 'setDetails', changes: { start: '10:30' } })
    expect(cycle.end).toBe('11:30')
    expect(slots(cycle)[0]).toBe('PHS 10:30-10:45')
  })

  it('remover tira só aquela aliada', () => {
    const cycle = ready()
    const left = run(cycle, { type: 'removeStop', stopId: cycle.route[1].id })
    expect(left.route.map(({ name }) => name)).toEqual(['PHS', 'RCC', 'DPH'])
  })

  it('aponta horários incoerentes', () => {
    const cycle = ready()
    const change = (index: number, changes: { start?: string; end?: string }) =>
      getTimeProblems(run(cycle, { type: 'updateStop', stopId: cycle.route[index].id, changes }))
    expect(change(0, { end: '10:50' })).toEqual(['PHS termina antes de começar.'])
    expect(change(3, { end: '12:10' })).toEqual(['DPH está fora do horário do ciclo.'])
    expect(change(0, { end: '11:20' })).toEqual(['RHC começa antes de a aliada anterior terminar.'])
  })
})

it('começar outro ciclo não aproveita nada do anterior', () => {
  const details = { ...DETAILS, number: '03' }
  expect(run(ready(), { type: 'reset', details })).toEqual(createCycle(details))
})
