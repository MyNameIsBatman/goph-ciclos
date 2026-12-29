import type { Action } from './actions'
import type { Cycle } from './cycle'

export type TabProps = { cycle: Cycle; act: (action: Action) => void }

export const CARD = 'rounded-md border border-edge bg-white'
