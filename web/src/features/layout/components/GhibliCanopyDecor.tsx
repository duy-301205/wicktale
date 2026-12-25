export function GhibliCanopyDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[var(--header-height)] z-0 h-72 overflow-hidden"
    >
      {/* Cành lá màu nước góc trên bên trái */}
      <svg
        viewBox="0 0 320 260"
        fill="none"
        className="absolute -top-3 -left-4 h-44 w-52 opacity-75 sm:h-60 sm:w-72"
      >
        <defs>
          <linearGradient id="leafLeftA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.48" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="leafLeftB" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-track)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.62" />
          </linearGradient>
        </defs>

        {/* Thân cành mảnh uốn lượn */}
        <path
          d="M-10 6 C 48 14, 92 38, 138 78 C 168 104, 198 118, 232 124"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.42"
        />
        <path
          d="M36 18 C 34 62, 24 106, 38 158 C 44 182, 54 202, 68 220"
          stroke="var(--accent-secondary)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.36"
        />
        <path
          d="M92 42 C 118 30, 148 28, 178 36"
          stroke="var(--accent-secondary)"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.32"
        />

        {/* Tán lá thon nhọn tự nhiên */}
        <g>
          <path d="M16 14 C 32 -2, 56 0, 56 18 C 42 26, 24 24, 16 14 Z" fill="url(#leafLeftA)" />
          <path d="M20 15 Q 38 13, 52 17" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.4" />

          <path d="M58 26 C 78 10, 102 14, 98 32 C 84 40, 66 36, 58 26 Z" fill="url(#leafLeftB)" />
          <path d="M62 27 Q 80 25, 94 30" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.38" />

          <path d="M108 52 C 128 36, 154 42, 148 62 C 132 68, 114 62, 108 52 Z" fill="url(#leafLeftA)" />
          <path d="M112 53 Q 130 51, 144 59" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.38" />

          <path d="M150 86 C 172 74, 194 84, 186 102 C 168 104, 154 96, 150 86 Z" fill="url(#leafLeftB)" />
          <path d="M192 110 C 212 102, 228 112, 220 126 C 204 128, 194 120, 192 110 Z" fill="url(#leafLeftA)" />

          <path d="M126 32 C 142 18, 164 20, 160 36 C 146 42, 132 38, 126 32 Z" fill="url(#leafLeftA)" />
          <path d="M168 34 C 186 24, 204 30, 196 44 C 182 46, 172 42, 168 34 Z" fill="url(#leafLeftB)" />

          {/* Lá rủ dọc cành trái */}
          <path d="M32 52 C 10 56, 4 76, 20 84 C 34 78, 38 62, 32 52 Z" fill="url(#leafLeftB)" />
          <path d="M38 78 C 56 84, 60 104, 44 112 C 32 106, 30 90, 38 78 Z" fill="url(#leafLeftA)" />
          <path d="M28 108 C 8 116, 4 136, 20 142 C 34 136, 36 120, 28 108 Z" fill="url(#leafLeftA)" />
          <path d="M36 144 C 54 152, 56 172, 40 178 C 28 170, 28 154, 36 144 Z" fill="url(#leafLeftB)" />
          <path d="M46 184 C 30 194, 30 212, 46 216 C 56 208, 56 194, 46 184 Z" fill="url(#leafLeftA)" />
        </g>
      </svg>

      {/* Cành lá màu nước góc trên bên phải */}
      <svg
        viewBox="0 0 320 260"
        fill="none"
        className="absolute -top-3 -right-4 h-44 w-52 opacity-75 sm:h-60 sm:w-72"
      >
        <defs>
          <linearGradient id="leafRightA" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.48" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="leafRightB" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-track)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.62" />
          </linearGradient>
        </defs>

        <path
          d="M330 8 C 272 16, 228 40, 182 80 C 152 106, 122 120, 88 126"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.42"
        />
        <path
          d="M284 20 C 286 64, 296 108, 282 160 C 276 184, 266 204, 252 222"
          stroke="var(--accent-secondary)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.36"
        />
        <path
          d="M228 44 C 202 32, 172 30, 142 38"
          stroke="var(--accent-secondary)"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.32"
        />

        <g>
          <path d="M304 16 C 288 0, 264 2, 264 20 C 278 28, 296 26, 304 16 Z" fill="url(#leafRightA)" />
          <path d="M300 17 Q 282 15, 268 19" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.4" />

          <path d="M262 28 C 242 12, 218 16, 222 34 C 236 42, 254 38, 262 28 Z" fill="url(#leafRightB)" />
          <path d="M258 29 Q 240 27, 226 32" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.38" />

          <path d="M212 54 C 192 38, 166 44, 172 64 C 188 70, 206 64, 212 54 Z" fill="url(#leafRightA)" />
          <path d="M208 55 Q 190 53, 176 61" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.38" />

          <path d="M170 88 C 148 76, 126 86, 134 104 C 152 106, 166 98, 170 88 Z" fill="url(#leafRightB)" />
          <path d="M128 112 C 108 104, 92 114, 100 128 C 116 130, 126 122, 128 112 Z" fill="url(#leafRightA)" />

          <path d="M194 34 C 178 20, 156 22, 160 38 C 174 44, 188 40, 194 34 Z" fill="url(#leafRightA)" />
          <path d="M152 36 C 134 26, 116 32, 124 46 C 138 48, 148 44, 152 36 Z" fill="url(#leafRightB)" />

          <path d="M288 54 C 310 58, 316 78, 300 86 C 286 80, 282 64, 288 54 Z" fill="url(#leafRightB)" />
          <path d="M282 80 C 264 86, 260 106, 276 114 C 288 108, 290 92, 282 80 Z" fill="url(#leafRightA)" />
          <path d="M292 110 C 312 118, 316 138, 300 144 C 286 138, 284 122, 292 110 Z" fill="url(#leafRightA)" />
          <path d="M284 146 C 266 154, 264 174, 280 180 C 292 172, 292 156, 284 146 Z" fill="url(#leafRightB)" />
          <path d="M274 186 C 290 196, 290 214, 274 218 C 264 210, 264 196, 274 186 Z" fill="url(#leafRightA)" />
        </g>
      </svg>
    </div>
  );
}
