import { Avatar } from './Avatar'
import { getPeople, isPresent, sameNick, TAGS, type Person } from './cycle'
import { CrownIcon, StarIcon } from './icons'
import { currentTime } from './localTime'
import { CARD, type TabProps } from './tab'
import { DraftInput, Field, NickForm } from './ui'

export function PeopleTab({ cycle, act }: TabProps) {
  return (
    <div className="flex flex-col gap-2">
      <section className={`${CARD} flex flex-col gap-2 p-3`}>
        <h2 className="heading">Adicionar participante</h2>
        <NickForm
          label="Nick do participante"
          button="Adicionar"
          onSubmit={(nick) => act({ type: 'addPerson', nick, now: currentTime() })}
        />
        <p className="text-xs leading-[1.4] text-muted">
          Durante o ciclo, a entrada é a hora em que você adiciona a pessoa. A presença segue a entrada e a saída;
          clique em uma aliada para corrigir.
        </p>
      </section>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,272px),1fr))] gap-2">
        {getPeople(cycle).map((person) => (
          <PersonCard key={person.nick} cycle={cycle} act={act} person={person} />
        ))}
      </ul>
    </div>
  )
}

function PersonCard({ cycle, act, person }: TabProps & { person: Person }) {
  const { nick } = person
  const isSupervisor = sameNick(nick, cycle.supervisor)
  const isAssistant = sameNick(nick, cycle.assistant)
  const roles = [isSupervisor && 'Supervisor', isAssistant && 'Auxiliar'].filter(Boolean)
  const absent = cycle.route.length > 0 && !cycle.route.some((stop) => isPresent(cycle, person, stop))

  const update = (changes: Partial<Pick<Person, 'entry' | 'exit' | 'tag'>>) =>
    act({ type: 'updatePerson', nick, changes })

  return (
    <li className={`${CARD} flex flex-col gap-2 p-2`}>
      <div className="flex items-center gap-2">
        <Avatar nick={nick} />
        <div className="min-w-0 flex-1">
          <strong className="block break-all">{nick}</strong>
          <span className="flex items-center gap-1 text-xs text-muted">
            {isSupervisor && <CrownIcon />}
            {isAssistant && <StarIcon />}
            {roles.join(' e ') || 'Participante'}
          </span>
        </div>
        <div className="flex gap-2" role="group" aria-label={`Sigla de ${nick}`}>
          {TAGS.map((tag) => {
            const selected = person.tag === tag
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                className={`size-9 rounded border border-active-edge text-[13px] font-bold ${selected ? 'bg-active text-white' : 'bg-tile'}`}
                onClick={() => update({ tag: selected ? null : tag })}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <Field label="Entrada">
          <DraftInput
            type="time"
            label={`Entrada de ${nick}`}
            value={person.entry ?? cycle.start}
            onCommit={(entry) => update({ entry: entry || null })}
          />
        </Field>
        <Field label="Saída">
          <DraftInput
            type="time"
            label={`Saída de ${nick}`}
            value={person.exit ?? cycle.end}
            onCommit={(exit) => update({ exit: exit || null })}
          />
        </Field>
      </div>

      <div className="flex flex-wrap gap-1">
        {cycle.route.map((stop) => {
          const present = isPresent(cycle, person, stop)
          return (
            <button
              key={stop.id}
              type="button"
              aria-pressed={present}
              aria-label={`${stop.name}: ${nick}`}
              onClick={() => act({ type: 'setPresence', nick, stopId: stop.id, present: !present })}
              className={`h-9 flex-[1_0_52px] rounded border px-1 text-[13px] font-bold ${
                present ? 'border-[#1f4a0d] bg-here text-white' : 'border-dashed border-edge bg-white text-edge line-through'
              }`}
            >
              {stop.name}
            </button>
          )
        })}
      </div>
      {absent && <p className="text-xs font-medium text-danger">Sem aliada visitada: fica fora da lista.</p>}

      {roles.length === 0 && (
        <div className="flex justify-between border-t border-well pt-1">
          <button
            type="button"
            className="btn-link text-link"
            aria-label={`${nick} saiu agora`}
            onClick={() => update({ exit: currentTime() })}
          >
            Saiu agora
          </button>
          <button
            type="button"
            className="btn-link text-danger"
            aria-label={`Remover ${nick}`}
            onClick={() => act({ type: 'removePerson', nick })}
          >
            Remover
          </button>
        </div>
      )}
    </li>
  )
}
