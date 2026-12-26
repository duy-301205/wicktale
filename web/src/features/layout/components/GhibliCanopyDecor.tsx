export function GhibliCanopyDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[var(--header-height)] z-0 h-80 overflow-hidden"
    >
      {/* Cành lá màu nước góc trên bên trái */}
      <svg
        viewBox="0 0 380 300"
        fill="none"
        className="absolute -top-2 -left-3 h-52 w-64 opacity-75 sm:h-72 sm:w-88"
      >
        <defs>
          <radialGradient id="canopyWashL" cx="25%" cy="20%" r="75%">
            <stop offset="0%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.65" />
            <stop offset="65%" stopColor="var(--accent-track)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leafMainL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.58" />
            <stop offset="55%" stopColor="var(--accent-track)" stopOpacity="0.72" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="leafSoftL" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-track)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.62" />
          </linearGradient>
          <filter id="softBlurL" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        {/* Lớp loang màu nước nền mờ phía sau tán lá */}
        <ellipse cx="78" cy="64" rx="88" ry="58" fill="url(#canopyWashL)" filter="url(#softBlurL)" />

        {/* Lớp lá xa (mờ nhẹ tạo chiều sâu) */}
        <g opacity="0.45" filter="url(#softBlurL)">
          <path d="M22 28 C 44 6, 76 12, 72 34 C 54 44, 32 38, 22 28 Z" fill="var(--accent-track)" />
          <path d="M96 40 C 122 20, 152 28, 144 50 C 124 58, 104 50, 96 40 Z" fill="var(--accent-secondary-soft)" />
          <path d="M44 96 C 18 106, 14 134, 36 138 C 52 128, 54 108, 44 96 Z" fill="var(--accent-track)" />
        </g>

        {/* Thân cành chính & cành nhánh có độ thon tự nhiên */}
        <path
          d="M-8 10 C 42 18, 86 38, 134 72 C 174 100, 212 114, 254 120"
          stroke="var(--accent-secondary)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeOpacity="0.52"
        />
        <path
          d="M36 20 C 32 66, 22 114, 38 168 C 46 196, 60 220, 78 240"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.44"
        />
        <path
          d="M84 40 C 118 24, 156 20, 198 30"
          stroke="var(--accent-secondary)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.38"
        />
        <path
          d="M148 82 C 178 72, 212 72, 240 84"
          stroke="var(--accent-secondary)"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.34"
        />

        {/* Lá chính sắc nét có cuống và gân lá */}
        <g>
          {/* Nhánh ngang trên */}
          <path d="M18 14 L 24 10" stroke="var(--accent-secondary)" strokeWidth="1" strokeOpacity="0.45" />
          <path d="M22 12 C 36 -4, 66 -2, 68 18 C 52 28, 30 24, 22 12 Z" fill="url(#leafMainL)" />
          <path d="M24 13 Q 45 11, 63 17" stroke="var(--accent-secondary)" strokeWidth="0.8" strokeOpacity="0.42" />

          <path d="M62 24 C 82 6, 110 10, 108 30 C 90 40, 70 36, 62 24 Z" fill="url(#leafSoftL)" />
          <path d="M65 25 Q 86 22, 103 29" stroke="var(--accent-secondary)" strokeWidth="0.75" strokeOpacity="0.38" />

          <path d="M116 26 C 134 10, 160 12, 158 28 C 142 36, 124 34, 116 26 Z" fill="url(#leafMainL)" />
          <path d="M120 26 Q 138 24, 154 27" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.38" />

          <path d="M168 26 C 186 16, 206 20, 202 34 C 188 38, 174 34, 168 26 Z" fill="url(#leafSoftL)" />

          {/* Nhánh chéo giữa */}
          <path d="M104 52 C 126 36, 156 42, 152 64 C 134 72, 112 64, 104 52 Z" fill="url(#leafMainL)" />
          <path d="M108 53 Q 129 51, 147 61" stroke="var(--accent-secondary)" strokeWidth="0.8" strokeOpacity="0.42" />

          <path d="M156 84 C 178 70, 204 78, 198 98 C 180 104, 162 96, 156 84 Z" fill="url(#leafSoftL)" />
          <path d="M160 85 Q 178 85, 194 95" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.36" />

          <path d="M204 108 C 224 98, 246 106, 240 122 C 224 126, 210 118, 204 108 Z" fill="url(#leafMainL)" />
          <path d="M244 118 C 258 112, 272 118, 266 128 C 256 130, 248 124, 244 118 Z" fill="url(#leafSoftL)" />

          {/* Lá rủ dọc cành trái */}
          <path d="M34 48 C 12 52, 4 74, 22 84 C 36 78, 42 60, 34 48 Z" fill="url(#leafMainL)" />
          <path d="M32 52 Q 24 68, 22 80" stroke="var(--accent-secondary)" strokeWidth="0.75" strokeOpacity="0.38" />

          <path d="M36 76 C 58 80, 64 102, 46 112 C 32 106, 30 88, 36 76 Z" fill="url(#leafSoftL)" />
          <path d="M38 80 Q 46 94, 45 108" stroke="var(--accent-secondary)" strokeWidth="0.7" strokeOpacity="0.34" />

          <path d="M28 110 C 8 118, 4 140, 22 148 C 36 140, 36 122, 28 110 Z" fill="url(#leafMainL)" />
          <path d="M26 114 Q 21 130, 22 144" stroke="var(--accent-secondary)" strokeWidth="0.75" strokeOpacity="0.38" />

          <path d="M38 148 C 58 156, 60 178, 42 186 C 30 178, 30 160, 38 148 Z" fill="url(#leafSoftL)" />
          <path d="M52 190 C 34 198, 32 218, 48 224 C 60 216, 60 200, 52 190 Z" fill="url(#leafMainL)" />
          <path d="M68 226 C 82 232, 84 246, 72 250 C 62 244, 62 232, 68 226 Z" fill="url(#leafSoftL)" />
        </g>

        {/* Đốm sáng nắng xuyên qua kẽ lá */}
        <circle cx="118" cy="96" r="4" fill="var(--accent-primary-soft)" fillOpacity="0.35" />
        <circle cx="88" cy="142" r="2.5" fill="var(--accent-primary-soft)" fillOpacity="0.3" />
      </svg>

      {/* Cành lá màu nước góc trên bên phải (bố cục bất đối xứng tự nhiên) */}
      <svg
        viewBox="0 0 380 300"
        fill="none"
        className="absolute -top-2 -right-3 h-52 w-64 opacity-75 sm:h-72 sm:w-88"
      >
        <defs>
          <radialGradient id="canopyWashR" cx="75%" cy="20%" r="75%">
            <stop offset="0%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.65" />
            <stop offset="65%" stopColor="var(--accent-track)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="leafMainR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.58" />
            <stop offset="55%" stopColor="var(--accent-track)" stopOpacity="0.72" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="leafSoftR" x1="85%" y1="0%" x2="15%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-track)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-secondary-soft)" stopOpacity="0.62" />
          </linearGradient>
          <filter id="softBlurR" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        <ellipse cx="300" cy="68" rx="92" ry="60" fill="url(#canopyWashR)" filter="url(#softBlurR)" />

        <g opacity="0.45" filter="url(#softBlurR)">
          <path d="M356 26 C 334 6, 302 12, 306 34 C 324 44, 346 38, 356 26 Z" fill="var(--accent-track)" />
          <path d="M276 46 C 250 26, 222 36, 230 58 C 250 64, 268 56, 276 46 Z" fill="var(--accent-secondary-soft)" />
          <path d="M336 106 C 362 116, 366 144, 344 148 C 328 138, 326 118, 336 106 Z" fill="var(--accent-track)" />
        </g>

        <path
          d="M388 12 C 334 22, 286 46, 238 86 C 200 116, 166 130, 126 134"
          stroke="var(--accent-secondary)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeOpacity="0.52"
        />
        <path
          d="M340 24 C 344 74, 354 122, 336 178 C 328 204, 314 226, 296 244"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.44"
        />
        <path
          d="M292 44 C 258 26, 222 22, 184 32"
          stroke="var(--accent-secondary)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.38"
        />

        <g>
          <path d="M358 14 C 342 -2, 312 0, 310 20 C 326 30, 348 26, 358 14 Z" fill="url(#leafMainR)" />
          <path d="M354 15 Q 334 13, 315 19" stroke="var(--accent-secondary)" strokeWidth="0.8" strokeOpacity="0.42" />

          <path d="M314 28 C 294 10, 266 14, 268 34 C 286 44, 306 40, 314 28 Z" fill="url(#leafSoftR)" />
          <path d="M310 29 Q 290 26, 273 33" stroke="var(--accent-secondary)" strokeWidth="0.75" strokeOpacity="0.38" />

          <path d="M260 28 C 242 12, 216 14, 218 30 C 234 38, 252 36, 260 28 Z" fill="url(#leafMainR)" />
          <path d="M206 30 C 188 20, 168 24, 172 38 C 186 42, 200 38, 206 30 Z" fill="url(#leafSoftR)" />

          <path d="M268 62 C 246 46, 216 52, 220 74 C 238 82, 260 74, 268 62 Z" fill="url(#leafMainR)" />
          <path d="M264 63 Q 243 61, 225 71" stroke="var(--accent-secondary)" strokeWidth="0.8" strokeOpacity="0.42" />

          <path d="M216 96 C 194 82, 168 90, 174 110 C 192 116, 210 108, 216 96 Z" fill="url(#leafSoftR)" />
          <path d="M168 120 C 148 110, 126 118, 132 134 C 148 138, 162 130, 168 120 Z" fill="url(#leafMainR)" />

          <path d="M344 54 C 366 58, 374 80, 356 90 C 342 84, 336 66, 344 54 Z" fill="url(#leafMainR)" />
          <path d="M346 58 Q 354 74, 356 86" stroke="var(--accent-secondary)" strokeWidth="0.75" strokeOpacity="0.38" />

          <path d="M340 84 C 318 88, 312 110, 330 120 C 344 114, 346 96, 340 84 Z" fill="url(#leafSoftR)" />
          <path d="M346 118 C 366 126, 370 148, 352 156 C 338 148, 338 130, 346 118 Z" fill="url(#leafMainR)" />
          <path d="M336 156 C 316 164, 314 186, 332 194 C 344 186, 344 168, 336 156 Z" fill="url(#leafSoftR)" />
          <path d="M322 198 C 340 206, 342 226, 326 232 C 314 224, 314 208, 322 198 Z" fill="url(#leafMainR)" />
          <path d="M304 232 C 290 238, 288 252, 300 256 C 310 250, 310 238, 304 232 Z" fill="url(#leafSoftR)" />
        </g>

        <circle cx="258" cy="108" r="4" fill="var(--accent-primary-soft)" fillOpacity="0.35" />
        <circle cx="290" cy="154" r="2.5" fill="var(--accent-primary-soft)" fillOpacity="0.3" />
      </svg>
    </div>
  );
}
