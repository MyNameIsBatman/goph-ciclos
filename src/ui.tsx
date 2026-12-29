import { useState, type FormEvent, type ReactNode } from 'react'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs text-muted">
      {label}
      {children}
    </label>
  )
}

type DraftInputProps = {
  value: string
  onCommit: (value: string) => void
  type?: 'text' | 'date' | 'time'
  label?: string
  className?: string
  maxLength?: number
}

/** Só confirma ao sair do campo ou apertar Enter, para que horas pela metade não mexam na rota. */
export function DraftInput({ value, onCommit, label, className = '', ...props }: DraftInputProps) {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft !== null && draft !== value) onCommit(draft)
    setDraft(null)
  }

  return (
    <input
      {...props}
      aria-label={label}
      className={`field ${className}`}
      value={draft ?? value}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && commit()}
    />
  )
}

type NickFormProps = { label: string; button: string; onSubmit: (nick: string) => void }

export function NickForm({ label, button, onSubmit }: NickFormProps) {
  const [nick, setNick] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!nick.trim()) return
    onSubmit(nick.trim())
    setNick('')
  }

  return (
    <form className="flex gap-1.5" onSubmit={submit}>
      <input
        className="field"
        aria-label={label}
        placeholder={label}
        maxLength={40}
        autoComplete="off"
        value={nick}
        onChange={(event) => setNick(event.target.value)}
      />
      <button type="submit" className="btn">
        {button}
      </button>
    </form>
  )
}
