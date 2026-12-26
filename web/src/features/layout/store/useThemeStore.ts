import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SiteTheme = "warm" | "sage" | "night" | "midnight";

export interface SiteThemeOption {
  readonly id: SiteTheme;
  readonly label: string;
  readonly description: string;
  readonly swatchClass: string;
}

export const SITE_THEME_OPTIONS: readonly SiteThemeOption[] = [
  {
    id: "warm",
    label: "Giấy kem ấm",
    description: "Tông be vàng dịu mắt mặc định",
    swatchClass: "bg-[#f4efe2] border-[#d49542]",
  },
  {
    id: "sage",
    label: "Xanh rêu Ghibli",
    description: "Sắc lá mạ tươi mát nhẹ nhàng",
    swatchClass: "bg-[#dce9c8] border-[#627d4c]",
  },
  {
    id: "night",
    label: "Đêm dịu",
    description: "Nền tối êm mắt khi đọc ban đêm",
    swatchClass: "bg-[#1b2024] border-[#d9a55b]",
  },
  {
    id: "midnight",
    label: "Đêm sâu",
    description: "Xanh đen trầm tĩnh, ánh vàng đồng",
    swatchClass: "bg-[#0a141a] border-[#e2b76d]",
  },
];

interface ThemeState {
  readonly siteTheme: SiteTheme;
  readonly setSiteTheme: (theme: SiteTheme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      siteTheme: "warm",
      setSiteTheme: (siteTheme) => set({ siteTheme }),
    }),
    {
      name: "wicktale-site-theme",
    }
  )
);
