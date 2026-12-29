import { useState } from 'react'

/** Usa `public/aliadas/<sigla>.png`; sem o arquivo, mostra um escudo neutro. */
export function AllyName({ name }: { name: string }) {
  const [missing, setMissing] = useState(false)

  return (
    <span className="inline-flex items-center gap-1.5">
      <img
        src={missing ? '/aliadas/sem-emblema.svg' : `/aliadas/${name}.png`}
        alt=""
        className="size-6.5 object-contain"
        onError={() => setMissing(true)}
      />
      {name}
    </span>
  )
}
