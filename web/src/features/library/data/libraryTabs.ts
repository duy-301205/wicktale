export type LibraryStatus = "reading" | "saved" | "completed";

export type LibraryTab = "all" | LibraryStatus;

export const LIBRARY_TABS: readonly {
  readonly id: LibraryTab;
  readonly label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "reading", label: "Đang đọc & nghe" },
  { id: "saved", label: "Đã lưu" },
  { id: "completed", label: "Đã hoàn thành" },
];
