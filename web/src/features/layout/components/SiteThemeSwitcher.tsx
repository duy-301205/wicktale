"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import {
  SITE_THEME_OPTIONS,
  useThemeStore,
} from "../store/useThemeStore";

interface SiteThemeSwitcherProps {
  readonly placement?: "bottom" | "top";
  readonly compact?: boolean;
}

export function SiteThemeSwitcher({
  placement = "bottom",
  compact = false,
}: SiteThemeSwitcherProps) {
  const { siteTheme, setSiteTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-site-theme", siteTheme);
  }, [siteTheme]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const currentOption =
    SITE_THEME_OPTIONS.find((option) => option.id === siteTheme) ??
    SITE_THEME_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Đổi màu nền (hiện tại: ${currentOption.label})`}
        title={`Màu nền: ${currentOption.label}`}
        className={`flex h-11 items-center gap-2 rounded-pill border border-line bg-surface text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern ${
          compact ? "w-11 justify-center px-0" : "px-3"
        }`}
      >
        <Palette className="h-4 w-4 text-sage" aria-hidden="true" />
        {!compact && (
          <span className="hidden xl:inline">{currentOption.label}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Chọn màu nền toàn trang web"
          className={`absolute right-0 z-50 w-64 rounded-md border border-line bg-surface p-1.5 shadow-[var(--shadow-float)] ${
            placement === "top" ? "bottom-full mb-2" : "mt-2"
          }`}
        >
          <p className="border-b border-line px-3 py-2 text-[11px] font-bold tracking-wide text-ink-secondary uppercase">
            Màu nền toàn web
          </p>

          <div className="mt-1 space-y-1">
            {SITE_THEME_OPTIONS.map((option) => {
              const active = option.id === siteTheme;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setSiteTheme(option.id);
                    setOpen(false);
                  }}
                  className={`flex min-h-[var(--touch-min)] w-full items-center justify-between gap-2.5 rounded-sm px-3 py-2 text-left transition-colors ${
                    active ? "bg-sage-soft/75" : "hover:bg-subtle/65"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 rounded-full border-2 ${option.swatchClass}`}
                    />
                    <span>
                      <span className="block text-xs font-bold text-ink">
                        {option.label}
                      </span>
                      <span className="block text-[11px] text-ink-secondary">
                        {option.description}
                      </span>
                    </span>
                  </span>

                  {active && (
                    <Check
                      className="h-4 w-4 shrink-0 text-sage"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
