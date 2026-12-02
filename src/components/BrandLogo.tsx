import italyMap from '@svg-maps/italy';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 44, className = '' }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id="trattoria-checkered" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#FFFFFF" />
          <rect x="0" y="0" width="10" height="10" fill="#B91C1C" fillOpacity="0.88" />
          <rect x="10" y="10" width="10" height="10" fill="#B91C1C" fillOpacity="0.88" />
          <rect x="10" y="0" width="10" height="10" fill="#DC2626" fillOpacity="0.22" />
          <rect x="0" y="10" width="10" height="10" fill="#DC2626" fillOpacity="0.22" />
        </pattern>
        <clipPath id="logo-frame-clip">
          <rect x="4" y="4" width="112" height="112" rx="18" />
        </clipPath>
      </defs>

      {/* Sfondo tovaglia quadrettata rossa e bianca */}
      <g clipPath="url(#logo-frame-clip)">
        <rect x="4" y="4" width="112" height="112" fill="url(#trattoria-checkered)" />
        <rect x="4" y="4" width="112" height="112" fill="#000000" fillOpacity="0.04" />
      </g>

      {/* Cornice raffinata */}
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="18"
        stroke="#7F1D1D"
        strokeWidth="3"
      />

      {/* Penisola Italiana centrata */}
      <g transform="translate(23, 12) scale(0.121)">
        {(italyMap.locations as Array<{ id: string; name: string; path: string }>).map((loc) => (
          <path
            key={loc.id}
            d={loc.path}
            fill="#FBF9F5"
            stroke="#1C1917"
            strokeWidth="12"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </svg>
  );
}
