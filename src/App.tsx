import { useSyncExternalStore, type ReactNode } from 'react'
import { CommandsTab } from './CommandsTab'
import { DetailsTab } from './DetailsTab'
import { HeroArt } from './HeroArt'
import { BubbleIcon, HeadIcon, LetterIcon, PlusIcon, StarIcon } from './icons'
import { defaultDetails } from './localTime'
import { MessageTab } from './MessageTab'
import { PeopleTab } from './PeopleTab'
import { useCycle } from './useCycle'

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function App() {
  const [cycle, act] = useCycle()
  const hash = useSyncExternalStore(subscribeToHash, () => location.hash)

  const tabs = [
    { hash: '#informacoes', label: 'Informações', icon: <StarIcon />, Content: DetailsTab },
    {
      hash: '#participantes',
      label: `Participantes (${cycle.people.length})`,
      icon: <HeadIcon size={20} />,
      Content: PeopleTab,
    },
    { hash: '#mensagem', label: 'Mensagem', icon: <LetterIcon />, Content: MessageTab },
    { hash: '#comandos', label: 'Comandos', icon: <BubbleIcon />, Content: CommandsTab },
  ]
  const open = tabs.find((tab) => tab.hash === hash) ?? tabs[0]

  const startOver = () => {
    if (!window.confirm('Começar um ciclo novo? Os dados do ciclo atual serão apagados.')) return
    act({ type: 'reset', details: defaultDetails() })
    location.hash = '#informacoes'
  }

  return (
    <div className="p-[clamp(10px,2vw,24px)]">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-lg border-2 border-black bg-body shadow-[0_6px_0_rgb(3_15_24/0.35)]">
        <p className="flex min-h-8 items-center justify-center border-t-2 border-b border-t-bar-light border-b-[#030f18] bg-bar font-bold text-white">
          Ciclos
        </p>
        <header className="relative border-t-4 border-head-light bg-head text-white">
          <HeroArt />
          <div className="relative flex items-center gap-3.5 px-4 py-3.5">
            <img src="/goph.png" alt="Emblema da GOPH" className="size-[78px] [image-rendering:pixelated]" />
            <div className="min-w-0">
              <h1 className="text-xl leading-tight font-bold">Ciclos GOPH</h1>
              <p className="mt-[3px] text-[13px] leading-[1.4] break-words text-[#dbe8ec]">
                {cycle.number ? `Ciclo ${cycle.number}` : 'Ciclo novo'}, {cycle.shift}, das {cycle.start} às{' '}
                {cycle.end}
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-wrap items-start gap-3 p-3">
          <div className="grid flex-[1_1_190px] grid-cols-[repeat(auto-fit,minmax(148px,1fr))] gap-1.5 rounded-md border border-edge-soft bg-[#e3e4dd] p-2">
            <nav aria-label="Abas do ciclo" className="contents">
              {tabs.map((tab) => (
                <MenuLink key={tab.hash} href={tab.hash} icon={tab.icon} current={tab === open}>
                  {tab.label}
                </MenuLink>
              ))}
            </nav>
            <button type="button" className={`${MENU_ITEM} tile hover:bg-white`} onClick={startOver}>
              <PlusIcon />
              Novo ciclo
            </button>
          </div>
          <main className="min-w-0 flex-[999_1_330px] rounded-md border border-edge-soft bg-well p-2">
            <open.Content cycle={cycle} act={act} />
          </main>
        </div>
      </div>
    </div>
  )
}

const MENU_ITEM = 'flex min-h-10 min-w-0 items-center gap-2.5 px-2.5 text-left font-medium'

type MenuLinkProps = { href: string; icon: ReactNode; current: boolean; children: ReactNode }

function MenuLink({ href, icon, current, children }: MenuLinkProps) {
  const look = current
    ? 'rounded border border-active-edge bg-active text-white shadow-[inset_0_1px_0_#87b2c2]'
    : 'rounded border border-edge-soft bg-tile shadow-[inset_0_1px_0_#fff] hover:bg-white'
  return (
    <a href={href} aria-current={current ? 'page' : undefined} className={`${MENU_ITEM} ${look}`}>
      {icon}
      {children}
    </a>
  )
}
