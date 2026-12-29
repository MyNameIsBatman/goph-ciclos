import { useEffect, useReducer } from 'react'
import { act, createCycle } from './actions'
import type { Cycle } from './cycle'
import { defaultDetails } from './localTime'

const STORAGE_KEY = 'goph-ciclo'

const load = (): Cycle => {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? JSON.parse(saved) : createCycle(defaultDetails())
}

export const useCycle = () => {
  const [cycle, dispatch] = useReducer(act, null, load)
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(cycle)), [cycle])
  return [cycle, dispatch] as const
}
