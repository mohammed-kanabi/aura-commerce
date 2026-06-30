interface FlagIconProps {
  code: string;
  className?: string;
}

// High-quality circular flag icons using detailed SVGs
const flags: Record<string, JSX.Element> = {
  en: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="w-full h-full">
      <defs>
        <clipPath id="flagClipEn"><circle cx="256" cy="256" r="256"/></clipPath>
      </defs>
      <g clipPath="url(#flagClipEn)">
        <rect width="512" height="512" fill="#012169"/>
        {/* White diagonals */}
        <path d="M0 0l512 512M512 0L0 512" stroke="#fff" strokeWidth="60"/>
        {/* Red diagonals */}
        <path d="M0 0l256 256M512 0L256 256" stroke="#C8102E" strokeWidth="20" transform="translate(0,-3)"/>
        <path d="M256 256l256 256M256 256L0 512" stroke="#C8102E" strokeWidth="20" transform="translate(0,3)"/>
        {/* White cross */}
        <path d="M256 0v512M0 256h512" stroke="#fff" strokeWidth="100"/>
        {/* Red cross */}
        <path d="M256 0v512M0 256h512" stroke="#C8102E" strokeWidth="60"/>
      </g>
    </svg>
  ),
  ku: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="w-full h-full">
      <defs>
        <clipPath id="flagClipKu"><circle cx="256" cy="256" r="256"/></clipPath>
      </defs>
      <g clipPath="url(#flagClipKu)">
        <rect width="512" height="170.67" fill="#ED2939"/>
        <rect y="170.67" width="512" height="170.66" fill="#fff"/>
        <rect y="341.33" width="512" height="170.67" fill="#078930"/>
        {/* Sun */}
        <circle cx="256" cy="256" r="60" fill="#FBDE44"/>
        {/* Sun rays */}
        {Array.from({ length: 21 }).map((_, i) => {
          const angle = (i * 360) / 21;
          const rad = (angle * Math.PI) / 180;
          const x1 = 256 + 68 * Math.cos(rad);
          const y1 = 256 + 68 * Math.sin(rad);
          const x2 = 256 + 90 * Math.cos(rad);
          const y2 = 256 + 90 * Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FBDE44" strokeWidth="6" strokeLinecap="round"/>;
        })}
      </g>
    </svg>
  ),
  ar: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="w-full h-full">
      <defs>
        <clipPath id="flagClipAr"><circle cx="256" cy="256" r="256"/></clipPath>
      </defs>
      <g clipPath="url(#flagClipAr)">
        <rect width="512" height="170.67" fill="#CE1126"/>
        <rect y="170.67" width="512" height="170.66" fill="#fff"/>
        <rect y="341.33" width="512" height="170.67" fill="#000"/>
        {/* Stars */}
        <g fill="#007A3D">
          <polygon points="256,220 262,238 282,238 266,250 272,268 256,258 240,268 246,250 230,238 250,238"/>
          <polygon points="220,240 226,258 246,258 230,270 236,288 220,278 204,288 210,270 194,258 214,258"/>
          <polygon points="292,240 298,258 318,258 302,270 308,288 292,278 276,288 282,270 266,258 286,258"/>
        </g>
      </g>
    </svg>
  ),
};

export function FlagIcon({ code, className = 'w-5 h-5 rounded-full' }: FlagIconProps) {
  return (
    <span className={`inline-flex items-center justify-center overflow-hidden ${className}`}>
      {flags[code] || <span className="w-full h-full bg-muted rounded-full" />}
    </span>
  );
}
