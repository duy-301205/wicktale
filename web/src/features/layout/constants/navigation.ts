export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const SITE_COPY = {
  brandName: "Wicktale",
  brandTagline: "Đèn đêm kể chuyện",
  searchPlaceholder: "Tìm truyện, tác giả, thể loại...",
  searchAriaLabel: "Tìm kiếm truyện",
  loginLabel: "Đăng nhập",
  registerLabel: "Đăng ký",
  openMenuLabel: "Mở menu điều hướng",
  closeMenuLabel: "Đóng menu điều hướng",
  footerNotice:
    "Wicktale — Đọc & nghe truyện chậm rãi. Mọi tác phẩm đều ghi rõ nguồn và quyền sử dụng.",
  syntheticVoiceNotice: "Một số truyện sử dụng giọng đọc tổng hợp.",
} as const;

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Khám phá", href: "/kham-pha" },
  { label: "Review sách", href: "/review-sach" },
  { label: "Tủ sách của tôi", href: "/tu-sach" },
  { label: "Âm thanh nền", href: "/am-thanh" },
] as const;
