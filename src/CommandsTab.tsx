import { COMMANDS } from './commands'
import { CARD } from './tab'
import { useCopy } from './useCopy'

export function CommandsTab() {
  const { copied, failed, copy } = useCopy()

  return (
    <section className={`${CARD} flex flex-col gap-2 p-3`}>
      <h2 className="heading">Comandos</h2>
      <p role="status" className="text-xs text-muted">
        {failed
          ? 'O navegador bloqueou a cópia. Selecione o texto do comando e copie.'
          : 'Clique em um comando para copiar.'}
      </p>
      <ul className="flex flex-col gap-1.5">
        {COMMANDS.map((command) => (
          <li key={command}>
            <button
              type="button"
              className="tile flex min-h-11 w-full items-center gap-2.5 px-2.5 py-1.5 text-left select-text hover:bg-white"
              onClick={() => copy(command)}
            >
              <span className="min-w-0 flex-1 wrap-anywhere">{command}</span>
              <span className={`shrink-0 text-xs font-bold ${copied === command ? 'text-here' : 'text-link'}`}>
                {copied === command ? 'Copiado' : 'Copiar'}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
