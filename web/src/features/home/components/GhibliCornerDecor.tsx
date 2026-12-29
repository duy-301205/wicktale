export function GhibliCornerDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-0 overflow-hidden select-none"
    >
      {/* Cành lá & đèn dầu treo góc trên bên trái */}
      <svg
        viewBox="0 0 320 260"
        fill="none"
        className="absolute -top-2 -left-4 h-44 w-56 opacity-80 sm:h-56 sm:w-72"
      >
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5d478" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#e8b354" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#e8b354" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Nhánh cây */}
        <path
          d="M-6 12 C48 24, 96 42, 168 28 C206 20, 232 10, 260 2"
          stroke="#6b8053"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M36 22 C44 64, 34 108, 12 152"
          stroke="#6b8053"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M92 31 C116 54, 134 80, 146 112"
          stroke="#758b5c"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Lá trái */}
        <path
          d="M52 24 C66 6, 94 6, 102 22 C88 34, 64 34, 52 24 Z"
          fill="#9ab57c"
          fillOpacity="0.72"
        />
        <path
          d="M118 30 C134 12, 162 12, 170 28 C154 40, 130 40, 118 30 Z"
          fill="#8aa76c"
          fillOpacity="0.68"
        />
        <path
          d="M178 24 C194 8, 218 10, 224 24 C208 35, 188 34, 178 24 Z"
          fill="#a8c18c"
          fillOpacity="0.65"
        />
        <path
          d="M36 58 C18 66, 12 88, 24 100 C40 90, 44 72, 36 58 Z"
          fill="#8ca86e"
          fillOpacity="0.7"
        />
        <path
          d="M28 102 C10 112, 6 134, 18 144 C34 134, 38 116, 28 102 Z"
          fill="#a4bd88"
          fillOpacity="0.62"
        />
        <path
          d="M110 52 C128 46, 144 58, 142 74 C126 76, 114 66, 110 52 Z"
          fill="#9bb67e"
          fillOpacity="0.66"
        />
        <path
          d="M134 86 C152 82, 164 96, 158 110 C142 110, 134 98, 134 86 Z"
          fill="#8ca86e"
          fillOpacity="0.6"
        />
        {/* Dây treo & đèn dầu */}
        <line
          x1="84"
          y1="30"
          x2="84"
          y2="112"
          stroke="#6b5c43"
          strokeWidth="1.5"
        />
        <circle cx="84" cy="144" r="46" fill="url(#lanternGlow)" />
        <path
          d="M72 118 H96 L92 112 H76 Z"
          fill="#5c5343"
          stroke="#463e30"
          strokeWidth="1.2"
        />
        <rect
          x="71"
          y="118"
          width="26"
          height="34"
          rx="9"
          fill="#f9e29c"
          fillOpacity="0.88"
          stroke="#6b5c43"
          strokeWidth="1.6"
        />
        <ellipse cx="84" cy="136" rx="5.5" ry="9" fill="#f5b841" />
        <ellipse cx="84" cy="138" rx="3" ry="5" fill="#fff4cf" />
        <path
          d="M74 152 H94 L90 158 H78 Z"
          fill="#5c5343"
          stroke="#463e30"
          strokeWidth="1.2"
        />
      </svg>

      {/* Cành lá góc trên bên phải */}
      <svg
        viewBox="0 0 280 220"
        fill="none"
        className="hidden sm:block sm:absolute sm:-top-2 sm:-right-4 sm:h-48 sm:w-64 sm:opacity-75"
      >
        <path
          d="M286 10 C230 28, 178 46, 114 38 C80 34, 52 22, 28 8"
          stroke="#6b8053"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M242 26 C234 68, 244 108, 266 148"
          stroke="#6b8053"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M192 36 C168 58, 150 84, 138 114"
          stroke="#758b5c"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M226 24 C212 6, 184 8, 176 24 C190 36, 214 34, 226 24 Z"
          fill="#9ab57c"
          fillOpacity="0.7"
        />
        <path
          d="M162 34 C146 16, 118 18, 110 34 C126 46, 150 44, 162 34 Z"
          fill="#8aa76c"
          fillOpacity="0.66"
        />
        <path
          d="M102 32 C86 16, 62 18, 56 32 C72 42, 92 42, 102 32 Z"
          fill="#a8c18c"
          fillOpacity="0.6"
        />
        <path
          d="M242 62 C260 70, 266 92, 254 104 C238 94, 234 76, 242 62 Z"
          fill="#8ca86e"
          fillOpacity="0.68"
        />
        <path
          d="M174 58 C156 52, 140 64, 142 80 C158 82, 170 72, 174 58 Z"
          fill="#9bb67e"
          fillOpacity="0.64"
        />
        <path
          d="M150 90 C132 86, 120 100, 126 114 C142 114, 150 102, 150 90 Z"
          fill="#8ca86e"
          fillOpacity="0.58"
        />
      </svg>
    </div>
  );
}
