export default function WalletIllustration() {
  return (
    <svg viewBox="0 0 350 258" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="wallet" x2="1" y2="1">
          <stop stopColor="#bdffdc"/>
          <stop offset="1" stopColor="#38c3a0"/>
        </linearGradient>
        <linearGradient id="coin" x2="1" y2="1">
          <stop stopColor="#ffedaa"/>
          <stop offset="1" stopColor="#ffb844"/>
        </linearGradient>
      </defs>
      <ellipse cx="174" cy="232" rx="133" ry="13" fill="#002c2c" opacity=".35"/>
      <g transform="rotate(-7 170 160)">
        <rect x="57" y="74" width="218" height="144" rx="22" fill="#1c9f86"/>
        <rect x="66" y="82" width="201" height="105" rx="15" fill="#103b40"/>
        <g transform="rotate(-13 121 104)">
          <rect x="86" y="49" width="146" height="96" rx="11" fill="url(#coin)"/>
          <path d="M86 68h146v16H86z" fill="#be7924"/>
        </g>
        <g transform="rotate(18 198 94)">
          <path d="M151 16l10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6 10 6 10-6v143H151Z" fill="#f6fffc"/>
          <circle cx="201" cy="52" r="18" fill="#b2f5d9"/>
          <path d="m193 52 6 6 11-13" stroke="#007465" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M169 84h64m-64 13h42m11 0h11" stroke="#aacccc" strokeWidth="5" strokeLinecap="round"/>
        </g>
        <rect x="57" y="108" width="223" height="122" rx="21" fill="#249f83"/>
        <rect x="57" y="103" width="223" height="120" rx="21" fill="url(#wallet)"/>
        <rect x="68" y="114" width="201" height="98" rx="14" stroke="#12876b" strokeDasharray="4 4" opacity=".55"/>
        <path d="M234 140h47q7 0 7 7v32q0 7-7 7h-47a23 23 0 0 1 0-46" fill="#0a4747"/>
        <circle cx="236" cy="163" r="10" fill="url(#coin)"/>
      </g>
      <g transform="rotate(12 73 195)">
        <circle cx="73" cy="199" r="35" fill="#c28224"/>
        <circle cx="73" cy="194" r="35" fill="url(#coin)"/>
        <circle cx="73" cy="194" r="28" stroke="#dfa036" strokeWidth="2"/>
        <path d="M73 176v36m9-29c-21-9-25 10-9 11s12 20-9 11" stroke="#a76915" strokeWidth="4" strokeLinecap="round"/>
      </g>
      <path d="M44 32q1 16 16 17-15 1-16 17-1-16-16-17 15-1 16-17M308 69q1 12 13 13-12 1-13 13-1-12-13-13 12-1 13-13" fill="#b2ffda"/>
      <circle cx="306" cy="193" r="4" fill="#ffda82"/>
      <circle cx="23" cy="118" r="3" fill="#86eccc"/>
    </svg>
  )
}
