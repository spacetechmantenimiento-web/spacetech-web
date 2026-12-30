/** Ventilador con aspas curvas. `ring` colorea el aro (la luz de la PC). */
export function Blades({ count = 9, size = 100, tone = "#8fb1f5", dark = "#3f6fce" }: { count?: number; size?: number; tone?: string; dark?: string }) {
  const r = size / 2, k = size / 100;
  return <g data-part="blades">
    {Array.from({ length: count }, (_, index) => <g key={index} transform={`rotate(${(360 / count) * index} ${r} ${r})`}>
      <path d={`M${r - 5 * k} ${r - 13 * k}C${r - 14 * k} ${r - 26 * k} ${r - 9 * k} ${r - 40 * k} ${r + 3 * k} ${r - 45 * k}C${r + 12 * k} ${r - 43 * k} ${r + 15 * k} ${r - 40 * k} ${r + 15 * k} ${r - 40 * k}C${r + 5 * k} ${r - 33 * k} ${r + 4 * k} ${r - 24 * k} ${r + 7 * k} ${r - 12 * k}Z`} fill={tone} />
      <path d={`M${r - 5 * k} ${r - 13 * k}C${r - 14 * k} ${r - 26 * k} ${r - 9 * k} ${r - 40 * k} ${r + 3 * k} ${r - 45 * k}C${r - 4 * k} ${r - 34 * k} ${r - 5 * k} ${r - 24 * k} ${r - 1 * k} ${r - 13 * k}Z`} fill={dark} />
    </g>)}
    <circle cx={r} cy={r} r={14 * k} fill="#f4f8ff" /><circle cx={r} cy={r} r={14 * k} fill="none" stroke="#a9bfe8" strokeWidth={2.5 * k} /><circle cx={r} cy={r} r={5 * k} fill="#0d63f6" />
  </g>;
}

/** Ventilador de laptop: carcasa con salida de aire. */
export function FanArt() {
  return <svg viewBox="0 0 145 160" aria-hidden>
    <rect x="10" y="4" width="125" height="16" rx="3" fill="#061433" />{Array.from({ length: 13 }, (_, index) => <path key={index} d={`M${17 + index * 9.3} 5v14`} stroke="#a9c1ee" strokeWidth="3.4" />)}
    <circle cx="72.5" cy="89" r="62" fill="#061433" /><circle cx="72.5" cy="89" r="62" fill="none" stroke="#dbe7ff" strokeWidth="3.5" />
    <g transform="translate(14.5 31)"><Blades count={13} size={116} /></g>
    {[[12, 30], [133, 30], [12, 148], [133, 148]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.4" fill="#dbe7ff" />)}
  </svg>;
}
