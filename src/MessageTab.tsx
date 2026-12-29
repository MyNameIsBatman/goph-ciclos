import { buildMessage, getMissingFields, getTimeProblems } from './cycle'
import { CARD, type TabProps } from './tab'
import { useCopy } from './useCopy'

export function MessageTab({ cycle }: TabProps) {
  const { copied, failed, copy } = useCopy()

  const message = buildMessage(cycle)
  const missing = getMissingFields(cycle)

  return (
    <section className={`${CARD} flex flex-col gap-3 p-3`}>
      <h2 className="heading">Mensagem para o WhatsApp</h2>
      <div role="status" className="flex flex-col gap-1 empty:hidden">
        {missing.length > 0 && <p>Falta preencher: {missing.join(', ')}.</p>}
        {getTimeProblems(cycle).map((problem) => (
          <p key={problem} className="font-medium text-danger">
            {problem}
          </p>
        ))}
        {failed && (
          <p className="font-medium text-danger">O navegador bloqueou a cópia. Selecione o texto abaixo e copie.</p>
        )}
      </div>
      <button type="button" className="btn btn-green w-full" onClick={() => copy(message)}>
        {copied === message ? 'Copiada' : 'Copiar mensagem'}
      </button>
      <pre className={`${CARD} p-2.5 font-sans text-[13px] leading-[1.45] wrap-anywhere whitespace-pre-wrap`}>{message}</pre>
    </section>
  )
}
