"use client";

/**
 * Hai cành hoa lá chìm ở hai góc trên cho nền các trang ngoài (Trang chủ, Khám phá...).
 * Đặt ở z-0 với độ mờ dịu để không che hoặc đè lên nội dung chính (z-10+).
 */
export function BotanicalCornerDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-0 hidden justify-between overflow-hidden select-none lg:flex"
    >
      {/* Cành góc trên trái */}
      <svg
        viewBox="0 0 220 200"
        fill="none"
        className="h-48 w-52 opacity-45 xl:h-56 xl:w-60"
      >
        <path
          d="M-8 14 C36 28, 86 38, 174 22"
          stroke="var(--accent-secondary)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M18 22 C10 56, 8 92, 34 128"
          stroke="var(--accent-secondary)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M54 29 C46 56, 58 84, 46 112"
          stroke="var(--accent-secondary)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M126 30 C142 46, 158 54, 184 50"
          stroke="var(--accent-secondary)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M28 24 C22 10, 38 6, 44 20 C38 26, 32 26, 28 24 Z"
          fill="var(--accent-track)"
          fillOpacity="0.6"
        />
        <path
          d="M68 29 C65 14, 82 12, 86 26 C79 32, 72 32, 68 29 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M108 30 C108 16, 124 15, 126 28 C119 33, 112 33, 108 30 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <path
          d="M148 26 C150 12, 166 13, 166 25 C159 30, 152 29, 148 26 Z"
          fill="var(--accent-track)"
          fillOpacity="0.45"
        />
        <path
          d="M14 58 C0 56, 0 72, 14 72 C19 66, 18 60, 14 58 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M18 88 C32 84, 34 98, 20 100 C16 95, 16 91, 18 88 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <path
          d="M52 64 C66 59, 68 74, 53 76 C49 71, 50 67, 52 64 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <circle
          cx="176"
          cy="22"
          r="3"
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="0.85"
        />
        <circle cx="176" cy="22" r="1.1" fill="var(--accent-primary)" />
        <circle
          cx="185"
          cy="50"
          r="2.6"
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="0.8"
        />
        <circle cx="185" cy="50" r="1" fill="var(--accent-primary)" />
      </svg>

      {/* Cành góc trên phải */}
      <svg
        viewBox="0 0 220 200"
        fill="none"
        className="h-48 w-52 opacity-45 xl:h-56 xl:w-60"
      >
        <path
          d="M228 16 C182 32, 134 42, 54 24"
          stroke="var(--accent-secondary)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M198 25 C208 58, 206 94, 182 132"
          stroke="var(--accent-secondary)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M156 33 C164 62, 152 88, 162 114"
          stroke="var(--accent-secondary)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M104 32 C88 48, 72 56, 46 50"
          stroke="var(--accent-secondary)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M190 26 C196 12, 180 8, 174 22 C180 28, 186 28, 190 26 Z"
          fill="var(--accent-track)"
          fillOpacity="0.6"
        />
        <path
          d="M148 31 C151 16, 134 14, 130 28 C137 34, 144 34, 148 31 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M108 31 C108 17, 92 16, 90 29 C97 34, 104 34, 108 31 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <path
          d="M74 27 C72 13, 56 14, 56 26 C63 31, 70 30, 74 27 Z"
          fill="var(--accent-track)"
          fillOpacity="0.45"
        />
        <path
          d="M204 60 C218 58, 218 74, 204 74 C199 68, 200 62, 204 60 Z"
          fill="var(--accent-track)"
          fillOpacity="0.55"
        />
        <path
          d="M198 92 C184 88, 182 102, 196 104 C200 99, 200 95, 198 92 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <path
          d="M158 68 C144 63, 142 78, 157 80 C161 75, 160 71, 158 68 Z"
          fill="var(--accent-track)"
          fillOpacity="0.5"
        />
        <circle
          cx="52"
          cy="24"
          r="3"
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="0.85"
        />
        <circle cx="52" cy="24" r="1.1" fill="var(--accent-primary)" />
        <circle
          cx="45"
          cy="50"
          r="2.6"
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="0.8"
        />
        <circle cx="45" cy="50" r="1" fill="var(--accent-primary)" />
        <circle
          cx="181"
          cy="134"
          r="2.8"
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="0.8"
        />
        <circle cx="181" cy="134" r="1" fill="var(--accent-primary)" />
      </svg>
    </div>
  );
}
