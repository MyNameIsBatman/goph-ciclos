import { useState } from 'react'

export const useCopy = () => {
  const [copied, setCopied] = useState('')
  const [failed, setFailed] = useState(false)

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return { copied, failed, copy }
}
