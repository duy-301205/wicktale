"use client";

/**
 * Các họa tiết SVG trang trí theo phong cách giấy viết thư cổ điển & thảo mộc.
 * Toàn bộ màu sắc dùng biến CSS để tự động thích ứng với chủ đề sáng / tối.
 */

export function CandleMark() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6 shrink-0"
    >
      {/* Quầng sáng nến */}
      <circle
        cx="14"
        cy="7"
        r="5.5"
        fill="var(--accent-primary-soft)"
        fillOpacity="0.65"
      />
      {/* Ngọn lửa */}
      <path
        d="M14 3.2C15.6 5.4 16.4 7 16.4 8.4C16.4 9.7 15.3 10.8 14 10.8C12.7 10.8 11.6 9.7 11.6 8.4C11.6 7 12.4 5.4 14 3.2Z"
        fill="var(--accent-primary)"
      />
      <path
        d="M14 5.4C14.7 6.5 15 7.4 15 8.2C15 8.9 14.5 9.4 14 9.4C13.5 9.4 13 8.9 13 8.2C13 7.4 13.3 6.5 14 5.4Z"
        fill="var(--bg-surface)"
        fillOpacity="0.85"
      />
      {/* Thân nến */}
      <rect
        x="11.5"
        y="11.5"
        width="5"
        height="9.5"
        rx="1.2"
        fill="var(--bg-surface)"
        stroke="var(--border-strong)"
        strokeWidth="1.2"
      />
      {/* Đế nến cổ điển */}
      <path
        d="M7.5 22.5H20.5C20.5 21 19 20.5 17.5 20.5H10.5C9 20.5 7.5 21 7.5 22.5Z"
        fill="var(--accent-primary)"
        stroke="var(--border-strong)"
        strokeWidth="1.1"
      />
      <path
        d="M20.2 21.5C21.6 21.5 22.5 20.5 22.5 19.3C22.5 18.2 21.6 17.5 20.5 17.8"
        stroke="var(--border-strong)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HangingLanternDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-14 left-2 z-0 hidden select-none xl:block"
    >
      <svg viewBox="0 0 160 220" fill="none" className="h-56 w-40 opacity-85">
        {/* Cành lá rủ góc trên trái */}
        <path
          d="M-6 8 C34 20, 74 28, 128 18"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M12 14 C8 34, 4 56, 22 76"
          stroke="var(--accent-secondary)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M44 20 C36 42, 46 66, 36 86"
          stroke="var(--accent-secondary)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Các chiếc lá */}
        <path
          d="M28 18 C22 8, 36 4, 42 15 C36 20, 31 20, 28 18 Z"
          fill="var(--accent-track)"
          fillOpacity="0.6"
        />
        <path
          d="M66 22 C64 10, 78 8, 82 20 C76 25, 70 25, 66 22 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M96 22 C96 10, 110 10, 112 21 C106 25, 100 25, 96 22 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <path
          d="M14 42 C2 40, 2 54, 14 54 C18 49, 17 44, 14 42 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M42 52 C54 48, 56 62, 43 64 C39 59, 40 55, 42 52 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />

        {/* Dây treo đèn lồng */}
        <line
          x1="78"
          y1="22"
          x2="78"
          y2="78"
          stroke="var(--border-strong)"
          strokeWidth="1.4"
          strokeDasharray="3 2"
        />

        {/* Quầng sáng ấm của đèn */}
        <circle
          cx="78"
          cy="118"
          r="34"
          fill="var(--accent-primary-soft)"
          fillOpacity="0.32"
        />

        {/* Mái đèn & thân đèn lồng cổ */}
        <path
          d="M62 86 C68 78, 88 78, 94 86 H62 Z"
          fill="var(--accent-secondary)"
          fillOpacity="0.85"
        />
        <rect
          x="65"
          y="86"
          width="26"
          height="42"
          rx="6"
          fill="var(--bg-surface)"
          fillOpacity="0.92"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        {/* Ánh nến bên trong */}
        <ellipse
          cx="78"
          cy="110"
          rx="7"
          ry="11"
          fill="var(--accent-primary)"
          fillOpacity="0.85"
        />
        <ellipse
          cx="78"
          cy="111"
          rx="3.2"
          ry="5.5"
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        />
        {/* Khung sọc đèn */}
        <line
          x1="72"
          y1="86"
          x2="72"
          y2="128"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeOpacity="0.7"
        />
        <line
          x1="84"
          y1="86"
          x2="84"
          y2="128"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeOpacity="0.7"
        />
        {/* Đế đèn */}
        <path
          d="M66 128 H90 L85 135 H71 L66 128 Z"
          fill="var(--accent-secondary)"
          fillOpacity="0.85"
        />
        <circle cx="78" cy="138" r="2.2" fill="var(--border-strong)" />
      </svg>
    </div>
  );
}

export function MarginLeavesDecor() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-8 left-3 z-0 hidden select-none xl:block"
      >
        <svg viewBox="0 0 90 110" fill="none" className="h-28 w-24 opacity-65">
          <path
            d="M8 102 C22 72, 42 46, 72 16"
            stroke="var(--accent-secondary)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M24 78 C12 68, 20 54, 32 64 C30 72, 27 76, 24 78 Z"
            fill="var(--accent-track)"
            fillOpacity="0.6"
          />
          <path
            d="M36 62 C48 56, 54 68, 40 72 C36 68, 35 64, 36 62 Z"
            fill="var(--accent-track)"
            fillOpacity="0.55"
          />
          <path
            d="M46 44 C36 32, 46 20, 56 32 C54 40, 50 43, 46 44 Z"
            fill="var(--accent-track)"
            fillOpacity="0.6"
          />
          <path
            d="M58 30 C70 24, 76 36, 62 40 C58 36, 57 32, 58 30 Z"
            fill="var(--accent-track)"
            fillOpacity="0.5"
          />
        </svg>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-3 z-0 hidden -translate-y-1/2 select-none xl:block"
      >
        <svg viewBox="0 0 80 100" fill="none" className="h-24 w-20 opacity-55">
          <path
            d="M72 88 C56 62, 40 40, 16 14"
            stroke="var(--accent-secondary)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M56 64 C66 54, 58 42, 48 52 C50 58, 53 62, 56 64 Z"
            fill="var(--accent-track)"
            fillOpacity="0.6"
          />
          <path
            d="M42 46 C30 40, 26 52, 38 56 C42 52, 43 48, 42 46 Z"
            fill="var(--accent-track)"
            fillOpacity="0.55"
          />
          <path
            d="M28 28 C38 18, 28 8, 20 20 C22 25, 25 27, 28 28 Z"
            fill="var(--accent-track)"
            fillOpacity="0.55"
          />
        </svg>
      </div>
    </>
  );
}

export function PaperCornerFlower() {
  return (
    <svg
      viewBox="0 0 110 90"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-16 w-20 select-none opacity-80 sm:h-20 sm:w-24"
    >
      {/* Nhành hoa ép khô góc trên trái tờ giấy */}
      <path
        d="M12 78 C22 52, 40 34, 78 16"
        stroke="var(--accent-secondary)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M28 52 C42 48, 54 50, 68 42"
        stroke="var(--accent-secondary)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Lá mảnh */}
      <path
        d="M22 60 C12 52, 16 42, 26 48 C27 54, 25 58, 22 60 Z"
        fill="var(--accent-track)"
        fillOpacity="0.65"
      />
      <path
        d="M36 44 C30 32, 40 26, 46 36 C44 42, 40 44, 36 44 Z"
        fill="var(--accent-track)"
        fillOpacity="0.55"
      />
      <path
        d="M52 46 C58 54, 68 50, 64 42 C58 41, 54 43, 52 46 Z"
        fill="var(--accent-track)"
        fillOpacity="0.5"
      />
      {/* Bông hoa nhỏ */}
      <circle
        cx="58"
        cy="24"
        r="5"
        fill="var(--accent-primary-soft)"
        stroke="var(--accent-primary)"
        strokeWidth="0.9"
      />
      <circle cx="58" cy="24" r="1.8" fill="var(--accent-primary)" />
      <circle
        cx="78"
        cy="16"
        r="4.2"
        fill="var(--accent-primary-soft)"
        stroke="var(--accent-primary)"
        strokeWidth="0.9"
      />
      <circle cx="78" cy="16" r="1.5" fill="var(--accent-primary)" />
      <circle
        cx="70"
        cy="41"
        r="3.6"
        fill="var(--accent-primary-soft)"
        stroke="var(--accent-primary)"
        strokeWidth="0.8"
      />
      <circle cx="70" cy="41" r="1.3" fill="var(--accent-primary)" />
    </svg>
  );
}

export function ChapterOrnament() {
  return (
    <svg
      viewBox="0 0 180 24"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-5 w-40 opacity-75"
    >
      {/* Nhánh lá đối xứng bên trái */}
      <path
        d="M20 12 H72"
        stroke="var(--accent-secondary)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M36 12 C32 6, 40 4, 44 10 C40 12, 38 12, 36 12 Z"
        fill="var(--accent-track)"
        fillOpacity="0.7"
      />
      <path
        d="M52 12 C48 18, 56 20, 60 14 C56 12, 54 12, 52 12 Z"
        fill="var(--accent-track)"
        fillOpacity="0.7"
      />
      {/* Chấm hoa giữa */}
      <circle cx="90" cy="12" r="2.4" fill="var(--accent-primary)" />
      <circle cx="81" cy="12" r="1.3" fill="var(--accent-secondary)" />
      <circle cx="99" cy="12" r="1.3" fill="var(--accent-secondary)" />
      {/* Nhánh lá đối xứng bên phải */}
      <path
        d="M108 12 H160"
        stroke="var(--accent-secondary)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M144 12 C148 6, 140 4, 136 10 C140 12, 142 12, 144 12 Z"
        fill="var(--accent-track)"
        fillOpacity="0.7"
      />
      <path
        d="M128 12 C132 18, 124 20, 120 14 C124 12, 126 12, 128 12 Z"
        fill="var(--accent-track)"
        fillOpacity="0.7"
      />
    </svg>
  );
}

export function RibbonBookmark() {
  return (
    <svg
      viewBox="0 0 28 56"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-12 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)] select-none sm:h-14 sm:w-7"
    >
      <defs>
        <linearGradient
          id="wicktale-ribbon-grad"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="var(--accent-track)"
            stopOpacity="0.72"
          />
          <stop
            offset="65%"
            stopColor="var(--accent-track)"
            stopOpacity="0.58"
          />
          <stop
            offset="100%"
            stopColor="var(--accent-secondary-soft)"
            stopOpacity="0.85"
          />
        </linearGradient>
      </defs>
      {/* Nếp gấp nhỏ phía trên mép giấy */}
      <path
        d="M2 2 H26 V6 H2 Z"
        fill="var(--accent-secondary)"
        fillOpacity="0.28"
      />
      {/* Thân dải ruy-băng đuôi én */}
      <path
        d="M3 2 H25 V52 L14 43 L3 52 Z"
        fill="url(#wicktale-ribbon-grad)"
        stroke="var(--accent-secondary)"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      {/* Đường chỉ khâu mảnh hai bên mép vải */}
      <line
        x1="6"
        y1="5"
        x2="6"
        y2="47"
        stroke="var(--bg-surface)"
        strokeOpacity="0.55"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />
      <line
        x1="22"
        y1="5"
        x2="22"
        y2="47"
        stroke="var(--bg-surface)"
        strokeOpacity="0.55"
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />
    </svg>
  );
}
