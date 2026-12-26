import { authCopy } from "./authCopy";

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly bio: string | null;
  readonly role: "member" | "admin";
}

function isAccount(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    typeof row.email === "string" &&
    (row.bio === null || typeof row.bio === "string") &&
    (row.role === "member" || row.role === "admin")
  );
}

export async function requestAccount(
  token: string,
  profile?: { name: string; bio?: string },
  signal?: AbortSignal,
): Promise<AuthUser> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  const response = await fetch(new URL("/v1/me", baseUrl), {
    method: profile ? "PATCH" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(profile && { "Content-Type": "application/json" }),
    },
    body: profile ? JSON.stringify(profile) : undefined,
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error(authCopy.profileFailed);
  const account: unknown = await response.json();
  if (!isAccount(account)) throw new Error(authCopy.profileFailed);
  return account;
}
