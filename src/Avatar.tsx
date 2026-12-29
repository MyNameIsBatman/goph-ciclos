import { useState } from 'react'
import { HeadIcon } from './icons'

const IMAGER = 'https://www.habbo.com.br/habbo-imaging/avatarimage'

const faceUrl = (nick: string) =>
  `${IMAGER}?${new URLSearchParams({ user: nick, headonly: '1', size: 'm', direction: '2', head_direction: '2' })}`

/** Rosto do nick no Habbo; sem a imagem, mostra uma cabeça genérica. */
export function Avatar({ nick }: { nick: string | null }) {
  const [failedNick, setFailedNick] = useState<string | null>(null)

  return (
    <span className="flex h-12 w-11 shrink-0 items-center justify-center overflow-hidden">
      {nick === null || failedNick === nick ? (
        <HeadIcon size={32} />
      ) : (
        <img
          src={faceUrl(nick)}
          alt=""
          className="max-w-none [image-rendering:pixelated]"
          onError={() => setFailedNick(nick)}
        />
      )}
    </span>
  )
}
