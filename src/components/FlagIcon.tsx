interface FlagIconProps {
  code: string;
  className?: string;
}

const flags: Record<string, JSX.Element> = {
  en: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30" className="w-full h-full">
      <clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
      <clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>
      <g clipPath="url(#s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/>
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/>
      </g>
    </svg>
  ),
  ku: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30" className="w-full h-full">
      <rect width="60" height="10" fill="#ED2939"/>
      <rect y="10" width="60" height="10" fill="#fff"/>
      <rect y="20" width="60" height="10" fill="#078930"/>
      <circle cx="30" cy="15" r="6" fill="#FBDE44"/>
    </svg>
  ),
  ar: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30" className="w-full h-full">
      <rect width="60" height="10" fill="#CE1126"/>
      <rect y="10" width="60" height="10" fill="#fff"/>
      <rect y="20" width="60" height="10" fill="#000"/>
      <text x="30" y="17.5" textAnchor="middle" fill="#007A3D" fontSize="5" fontWeight="bold" fontFamily="serif">الله أكبر</text>
    </svg>
  ),
};

export function FlagIcon({ code, className = 'w-5 h-3.5' }: FlagIconProps) {
  return (
    <span className={`inline-block rounded-sm overflow-hidden shadow-sm ${className}`}>
      {flags[code] || <span className="w-full h-full bg-muted" />}
    </span>
  );
}
