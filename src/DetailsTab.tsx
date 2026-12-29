import type { ReactNode } from 'react'
import { ALLIES } from './allies'
import { AllyName } from './AllyName'
import { Avatar } from './Avatar'
import { SHIFTS, type Details } from './cycle'
import { CrownIcon, StarIcon } from './icons'
import { CARD, type TabProps } from './tab'
import { DraftInput, Field, NickForm } from './ui'

export function DetailsTab({ cycle, act }: TabProps) {
  const change = (changes: Partial<Details>) => act({ type: 'setDetails', changes })

  const input = (key: 'date' | 'number' | 'code' | 'start' | 'end', type: 'text' | 'date' | 'time') => (
    <DraftInput
      type={type}
      maxLength={20}
      value={cycle[key]}
      onCommit={(value) => (value || type === 'text') && change({ [key]: value })}
    />
  )

  const role = (key: 'supervisor' | 'assistant', label: string, icon: ReactNode) => (
    <RoleField
      label={label}
      icon={icon}
      nick={cycle[key]}
      onChange={(nick) => act({ type: 'setRole', role: key, nick })}
    />
  )

  return (
    <section className={`${CARD} flex flex-col gap-3.5 p-3`}>
      <h2 className="heading">Dados do ciclo</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(112px,1fr))] gap-2.5">
        <Field label="Data">{input('date', 'date')}</Field>
        <Field label="Turno">
          <select
            className="field"
            value={cycle.shift}
            onChange={(event) => change({ shift: event.target.value as Details['shift'] })}
          >
            {SHIFTS.map((shift) => (
              <option key={shift}>{shift}</option>
            ))}
          </select>
        </Field>
        <Field label="Ciclo">{input('number', 'text')}</Field>
        <Field label="Código">{input('code', 'text')}</Field>
        <Field label="Início">{input('start', 'time')}</Field>
        <Field label="Término">{input('end', 'time')}</Field>
      </div>
      <div className="flex flex-col gap-1.5">
        {role('supervisor', 'Supervisor', <CrownIcon />)}
        {role('assistant', 'Auxiliar', <StarIcon />)}
      </div>
      <Route cycle={cycle} act={act} />
    </section>
  )
}

type RoleFieldProps = {
  label: string
  icon: ReactNode
  nick: string | null
  onChange: (nick: string | null) => void
}

function RoleField({ label, icon, nick, onChange }: RoleFieldProps) {
  return (
    <div className="tile flex items-center gap-2 px-2 py-1.5">
      <Avatar nick={nick} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-[5px] text-xs text-muted">
          {icon}
          {label}
        </p>
        {nick === null ? (
          <NickForm label={`Nick do ${label.toLowerCase()}`} button="Definir" onSubmit={onChange} />
        ) : (
          <strong className="break-all">{nick}</strong>
        )}
      </div>
      {nick !== null && (
        <button type="button" className="btn" aria-label={`Trocar ${label.toLowerCase()}`} onClick={() => onChange(null)}>
          Trocar
        </button>
      )}
    </div>
  )
}

function Route({ cycle, act }: TabProps) {
  const unused = ALLIES.filter((name) => !cycle.route.some((stop) => stop.name === name))

  return (
    <>
      <h2 className="heading border-t border-[#c3c5ba] pt-3">Rota de aliadas</h2>
      {cycle.route.length > 0 && (
        <ol className="flex flex-col gap-1.5">
          {cycle.route.map((stop) => (
            <li key={stop.id} className="tile flex flex-wrap items-center gap-1.5 px-2 py-1.5">
              <strong className="flex flex-[1_1_68px]">
                <AllyName name={stop.name} />
              </strong>
              {(['start', 'end'] as const).map((key) => (
                <DraftInput
                  key={key}
                  type="time"
                  className="max-w-[90px] px-1 sm:px-2"
                  label={`${key === 'start' ? 'Início' : 'Fim'} da ${stop.name}`}
                  value={stop[key]}
                  onCommit={(value) => value && act({ type: 'updateStop', stopId: stop.id, changes: { [key]: value } })}
                />
              ))}
              <button
                type="button"
                className="btn px-[7px]"
                aria-label={`Tirar ${stop.name}`}
                onClick={() => act({ type: 'removeStop', stopId: stop.id })}
              >
                Tirar
              </button>
            </li>
          ))}
        </ol>
      )}
      {unused.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted">Aliadas homologadas: clique para colocar na rota</p>
          <div className="flex flex-wrap gap-1.5">
            {unused.map((name) => (
              <button
                key={name}
                type="button"
                className="btn px-2.5"
                aria-label={`Adicionar ${name} à rota`}
                onClick={() => act({ type: 'addStop', name })}
              >
                <AllyName name={name} />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
