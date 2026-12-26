import type { AuthUser } from "./accountApi";

export function getLoginDestination(
  role: AuthUser["role"],
  next: string | null,
): string {
  if (
    next &&
    (next === "/tu-sach" ||
      /^\/(?:doc|truyen)\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(next))
  ) {
    return next;
  }
  return role === "admin" ? "/admin" : "/";
}
