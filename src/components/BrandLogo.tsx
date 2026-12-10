export function BrandLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="SolarBridge Nigeria logo"
    >
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#f4b400" />
      <circle cx="24" cy="17" r="5.4" fill="#0d3b36" />
      <path
        d="M24 6.2v3.2M24 24.6v3.2M13.2 17h3.2M31.6 17h3.2M16.4 9.4l2.2 2.2M29.4 22.4l2.2 2.2M31.6 9.4l-2.2 2.2M18.6 22.4l-2.2 2.2"
        stroke="#0d3b36"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M10 33h28l-4.5 8h-19z" fill="#0d3b36" />
      <path d="M17 33v8M24 33v8M31 33v8M8.5 37h31" stroke="#f4b400" strokeWidth="1.4" opacity="0.55" />
    </svg>
  );
}
