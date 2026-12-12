type IconName =
  | 'grid'
  | 'book'
  | 'user'
  | 'chart'
  | 'video'
  | 'file'
  | 'check'
  | 'arrow'
  | 'search'
  | 'lock'
  | 'plus'
  | 'trash'
  | 'up'
  | 'down'
  | 'logout'
  | 'wallet'
  | 'store'
  | 'spark'
  | 'star'
  | 'clock'
  | 'play'
  | 'code'
  | 'palette'
  | 'briefcase'
  | 'globe'
  | 'megaphone'
  | 'menu'
  | 'close'
  | 'users'
  | 'award'
  | 'shield'
  | 'arrowLeft'

const paths: Record<IconName, string> = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4zM20 4h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-3.3 3.6-6 8-6s8 2.7 8 6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3z',
  file: 'M6 2h8l4 4v16H6zM14 2v4h4',
  check: 'M4 12.5l5 5L20 6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  lock: 'M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  logout: 'M15 4h4v16h-4M11 8l-4 4 4 4M3 12h8',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9H5a2 2 0 0 1-2-2zM3 7l2-3h11l2 3M17 13h.01',
  store: 'M3 9l2-5h14l2 5M3 9h18v11H3zM9 20v-6h6v6',
  spark: 'M12 3l2.2 6.3L20 12l-5.8 2.7L12 21l-2.2-6.3L4 12l5.8-2.7z',
  star: 'M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2',
  play: 'M8 5.5l10 6.5-10 6.5z',
  code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.2 3H16a2 2 0 0 0-1.4 3.4c.4.4.4 1.1-.2 1.6-.7.6-1.5 1-2.4 1zM8 9h.01M11 7h.01M15.5 9h.01',
  briefcase: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.5 9h17M3.5 15h17M12 3c2.5 2.4 3.8 5.5 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.5-3.8-9S9.5 5.4 12 3z',
  megaphone: 'M4 10v4a2 2 0 0 0 2 2h1l2 4h2l-1.6-4H12l7 4V6l-7 4H6a2 2 0 0 0-2 2zM20 10v4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-3.3 3.1-6 7-6s7 2.7 7 6M17 4.5a3.5 3.5 0 0 1 0 7M18.5 15c2 .9 3.5 2.6 3.5 6',
  award: 'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 14L7 22l5-2.6L17 22l-1.5-8',
  shield: 'M12 3l7 3v5.5c0 4.3-2.9 7.9-7 9.5-4.1-1.6-7-5.2-7-9.5V6z',
  arrowLeft: 'M19 12H5M11 18l-6-6 6-6',
}

export function Icon({
  name,
  size = 18,
  strokeWidth = 1.6,
  fill = 'none',
}: {
  name: IconName
  size?: number
  strokeWidth?: number
  fill?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: '0 0 auto' }}
    >
      <path d={paths[name]} />
    </svg>
  )
}

/** filled star, used for ratings */
export function Star({ size = 14 }: { size?: number }) {
  return (
    <span className="star-inline" aria-hidden="true">
      <Icon name="star" size={size} fill="currentColor" strokeWidth={1} />
    </span>
  )
}

export type { IconName }
