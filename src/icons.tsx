import type { ReactNode } from 'react'

function Pixels({ size, grid, children }: { size: number; grid: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

export const HeadIcon = ({ size }: { size: number }) => (
  <Pixels size={size} grid={12}>
    <path fill="#000" d="M3 0h6v1h2v2h1v5h-1v2H9v2H3v-2H1V8H0V3h1V1h2z" />
    <path fill="#8a7a6a" d="M3 1h6v1h2v3H1V2h2z" />
    <path fill="#e3c4a4" d="M2 5h9v3h-1v1H8v2H4V9H3V8H1V6h1z" />
    <path fill="#000" d="M5 6h1v1H5zM8 6h1v1H8z" />
  </Pixels>
)

export const CrownIcon = () => (
  <Pixels size={14} grid={9}>
    <path fill="#6b4700" d="M0 1h1v1h1v1h1V2h1V1h1v1h1v1h1V2h1V1h1v7H0z" />
    <path fill="#ffc61a" d="M1 4h1V3h1v1h1V3h1v1h1V3h1v1h1v3H1z" />
  </Pixels>
)

export const StarIcon = () => (
  <Pixels size={14} grid={9}>
    <path fill="#6b4700" d="M4 0h1v3h4v2H7v1h1v3H6V8H3v1H1V6h1V5H0V3h4z" />
    <path fill="#ffc61a" d="M4 2h1v2h2v1H6v2H5V6H4v1H3V5H2V4h2z" />
  </Pixels>
)

export const PlusIcon = () => (
  <Pixels size={18} grid={9}>
    <path fill="#1f4a0d" d="M3 0h3v3h3v3H6v3H3V6H0V3h3z" />
    <path fill="#5cc02e" d="M4 1h1v3h3v1H5v3H4V5H1V4h3z" />
  </Pixels>
)

export const LetterIcon = () => (
  <Pixels size={18} grid={11}>
    <path fill="#3a2c1a" d="M0 1h11v9H0z" />
    <path fill="#f7ecd2" d="M1 2h9v7H1z" />
    <path fill="#b08d57" d="M1 2h1v1h1v1h1v1h1v1h1V5h1V4h1V3h1V2h1v1H9v1H8v1H7v1H6v1H5V6H4V5H3V4H2V3H1z" />
  </Pixels>
)

export const BubbleIcon = () => (
  <Pixels size={18} grid={11}>
    <path fill="#1d3a47" d="M1 0h9v1h1v6h-1v1H6v1H5v1H4v1H3V8H1V7H0V1h1z" />
    <path fill="#fff" d="M1 1h9v6H5v1H4V7H1z" />
    <path fill="#2f6f8a" d="M3 3h5v1H3zM3 5h3v1H3z" />
  </Pixels>
)
