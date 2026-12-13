export function LogoMark({
  size = 40,
  light = false,
}: {
  size?: number;
  light?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="CampusHire logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="ch-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4588d9" />
          <stop offset="1" stopColor="#7c21eb" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="18"
        fill={light ? "rgba(255,255,255,0.22)" : "url(#ch-grad)"}
        stroke={light ? "rgba(255,255,255,0.7)" : "none"}
        strokeWidth="1.5"
      />
      <polygon points="32,16 54,26 32,36 10,26" fill="#fff" />
      <path
        d="M19 31V41C19 45 25 48 32 48S45 45 45 41V31L32 37Z"
        fill="#fff"
        fillOpacity="0.92"
      />
      <path
        d="M54 26V40"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="54" cy="43" r="2.8" fill="#fff" />
    </svg>
  );
}
export function Logo({
  size = 40,
  light = false,
}: {
  size?: number;
  light?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark size={size} light={light} />
      <span
        className="font-extrabold leading-none tracking-tight"
        style={{ fontSize: size * 0.62 }}
      >
        <span className={`font-semibold ${light ? "text-white" : ""}`}>
          Campus
        </span>
        <span
          className={
            light
              ? "text-white"
              : "bg-gradient-to-r from-[#4588d9] to-[#7c21eb] bg-clip-text text-transparent"
          }
        >
          Hire
        </span>
      </span>
    </span>
  );
}
