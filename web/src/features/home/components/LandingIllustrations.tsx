export function SyncReadingIllustration() {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-16 w-24"
    >
      {/* Lá trang trí */}
      <path
        d="M28 54 C14 48, 12 34, 24 30 C32 36, 34 46, 28 54 Z"
        fill="#a3bc86"
        fillOpacity="0.7"
      />
      <path
        d="M92 54 C106 48, 108 34, 96 30 C88 36, 86 46, 92 54 Z"
        fill="#96b078"
        fillOpacity="0.65"
      />
      {/* Sách mở */}
      <path
        d="M26 42 C38 36, 50 38, 60 44 C70 38, 82 36, 94 42 L90 66 C78 60, 68 62, 60 67 C52 62, 42 60, 30 66 Z"
        fill="#faf5e6"
        stroke="#7b6f58"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="60" y1="44" x2="60" y2="67" stroke="#8d7f66" strokeWidth="1.3" />
      <path
        d="M35 48 C42 46, 48 47, 54 50 M34 54 C42 52, 48 53, 54 56"
        stroke="#a79c84"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M85 48 C78 46, 72 47, 66 50 M86 54 C78 52, 72 53, 66 56"
        stroke="#a79c84"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Tai nghe */}
      <path
        d="M44 36 C44 19, 76 19, 76 36"
        stroke="#5d584b"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <rect x="40" y="32" width="7" height="13" rx="3.5" fill="#6f695b" />
      <rect x="73" y="32" width="7" height="13" rx="3.5" fill="#6f695b" />
    </svg>
  );
}

export function AmbientCloudIllustration() {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-16 w-24"
    >
      {/* Lá bên trái mây */}
      <path
        d="M28 38 C16 32, 16 18, 28 16 C35 22, 35 32, 28 38 Z"
        fill="#a3bc86"
        fillOpacity="0.72"
      />
      <path
        d="M24 44 C12 46, 10 34, 20 30 C28 32, 29 38, 24 44 Z"
        fill="#8ba76c"
        fillOpacity="0.6"
      />
      {/* Đám mây màu nước */}
      <path
        d="M36 48 H84 C92 48, 97 42, 95 35 C94 29, 88 26, 82 27 C79 18, 69 14, 60 17 C54 14, 45 18, 43 26 C35 26, 29 32, 30 39 C30 44, 33 48, 36 48 Z"
        fill="#c8d6d2"
        fillOpacity="0.85"
        stroke="#8ea19d"
        strokeWidth="1.4"
      />
      {/* Hạt mưa */}
      <path
        d="M44 55 L41 64 M55 56 L52 67 M66 55 L63 65 M77 56 L74 66"
        stroke="#7da09b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RightsScrollIllustration() {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-16 w-24"
    >
      {/* Lá hai bên */}
      <path
        d="M34 52 C20 46, 20 32, 32 28 C39 34, 40 44, 34 52 Z"
        fill="#a3bc86"
        fillOpacity="0.7"
      />
      <path
        d="M86 52 C100 46, 100 32, 88 28 C81 34, 80 44, 86 52 Z"
        fill="#96b078"
        fillOpacity="0.68"
      />
      {/* Cuộn giấy */}
      <path
        d="M42 18 H78 L75 64 H39 Z"
        fill="#f7eed8"
        stroke="#8b7a5d"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M48 28 H70 M47 35 H69 M47 42 H64 M46 49 H60"
        stroke="#b0a084"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Dấu sáp đỏ */}
      <circle cx="71" cy="56" r="7.5" fill="#c75243" />
      <circle cx="71" cy="56" r="4.5" stroke="#f5d2c8" strokeWidth="1" />
      <path d="M68 63 L66 72 L71 69 L75 72 L74 63" fill="#b44638" />
    </svg>
  );
}

export function LeafSprigDivider() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-3 py-1"
    >
      <span className="h-px flex-1 bg-line" />
      <svg viewBox="0 0 64 22" fill="none" className="h-5 w-14 shrink-0">
        <path
          d="M6 12 C20 12, 44 12, 58 10"
          stroke="#6f8756"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M24 11 C20 4, 28 2, 32 9 C28 13, 25 12, 24 11 Z"
          fill="#9ab57c"
          fillOpacity="0.85"
        />
        <path
          d="M36 11 C38 4, 46 4, 44 11 C40 13, 37 12, 36 11 Z"
          fill="#8aa76c"
          fillOpacity="0.8"
        />
        <path
          d="M30 12 C28 18, 35 20, 38 13 C34 11, 31 11, 30 12 Z"
          fill="#a3bc86"
          fillOpacity="0.8"
        />
      </svg>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
