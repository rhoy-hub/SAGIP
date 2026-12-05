export default function PawLogo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pawlg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7A93B" />
          <stop offset="1" stopColor="#E8720C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#pawlg)" />
      <g fill="#FFFFFF">
        <ellipse cx="32" cy="42" rx="11" ry="9.5" />
        <circle cx="20" cy="27" r="5.2" />
        <circle cx="32" cy="21" r="5.8" />
        <circle cx="44" cy="27" r="5.2" />
        <circle cx="26.5" cy="33" r="4.4" />
        <circle cx="37.5" cy="33" r="4.4" />
      </g>
    </svg>
  )
}
