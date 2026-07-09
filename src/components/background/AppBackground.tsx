export default function AppBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden>
      {/* Deep ocean radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(6,50,90,0.18),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(3,20,45,0.22),transparent_55%)]" />

      {/* Ambient gold glow — top right */}
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[100px]" />
      {/* Ambient cyan glow — bottom left */}
      <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-progress/[0.03] rounded-full blur-[100px]" />

      {/* Compass Rose watermark — centre */}
      <svg
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-[0.025] select-none animate-compass-float"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer ring */}
        <circle cx="100" cy="100" r="96" stroke="#c9a84c" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="80" stroke="#c9a84c" strokeWidth="0.4" />
        <circle cx="100" cy="100" r="60" stroke="#c9a84c" strokeWidth="0.4" />

        {/* Cardinal points — N S E W large arrows */}
        <polygon points="100,4 106,40 100,30 94,40" fill="#c9a84c" />
        <polygon points="100,196 106,160 100,170 94,160" fill="#c9a84c" />
        <polygon points="196,100 160,106 170,100 160,94" fill="#c9a84c" />
        <polygon points="4,100 40,106 30,100 40,94" fill="#c9a84c" />

        {/* Intercardinal NE NW SE SW smaller diamonds */}
        <polygon points="168,32 155,55 150,50 155,45" fill="#c9a84c" opacity="0.7" />
        <polygon points="32,32 45,55 50,50 45,45" fill="#c9a84c" opacity="0.7" />
        <polygon points="168,168 155,145 150,150 155,155" fill="#c9a84c" opacity="0.7" />
        <polygon points="32,168 45,145 50,150 45,155" fill="#c9a84c" opacity="0.7" />

        {/* 8-point star inner */}
        <polygon points="100,42 103,95 100,58 97,95" fill="#c9a84c" opacity="0.5" />
        <polygon points="100,158 103,105 100,142 97,105" fill="#c9a84c" opacity="0.5" />
        <polygon points="42,100 95,103 58,100 95,97" fill="#c9a84c" opacity="0.5" />
        <polygon points="158,100 105,103 142,100 105,97" fill="#c9a84c" opacity="0.5" />

        {/* Centre circle */}
        <circle cx="100" cy="100" r="5" fill="#c9a84c" opacity="0.8" />
        <circle cx="100" cy="100" r="10" stroke="#c9a84c" strokeWidth="0.5" />

        {/* N label */}
        <text x="97" y="20" fill="#c9a84c" fontSize="8" fontFamily="serif" fontWeight="bold">N</text>
        <text x="97" y="188" fill="#c9a84c" fontSize="8" fontFamily="serif" fontWeight="bold">S</text>
        <text x="183" y="103" fill="#c9a84c" fontSize="8" fontFamily="serif" fontWeight="bold">E</text>
        <text x="8" y="103" fill="#c9a84c" fontSize="8" fontFamily="serif" fontWeight="bold">W</text>
      </svg>

      {/* Subtle sea route lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.018]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id="sea-grid" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#c9a84c" strokeWidth="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sea-grid)" />

        {/* Diagonal route lines */}
        <line x1="0" y1="40%" x2="100%" y2="60%" stroke="#c9a84c" strokeWidth="0.5" strokeDasharray="6 14" />
        <line x1="0" y1="70%" x2="100%" y2="30%" stroke="#c9a84c" strokeWidth="0.5" strokeDasharray="6 14" />
        <line x1="20%" y1="0" x2="80%" y2="100%" stroke="#c9a84c" strokeWidth="0.4" strokeDasharray="4 18" />
      </svg>
    </div>
  );
}
