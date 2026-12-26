import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export const authConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export function supabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Dịch vụ đăng nhập chưa được cấu hình.");
  return (client ??= createClient(url, key, { auth: { flowType: "pkce" } }));
}
export async function getAccessToken(): Promise<string> {
  const { data, error } = await supabase().auth.getSession();
  if (error || !data.session) throw new Error("Phiên đăng nhập đã hết hạn.");
  return data.session.access_token;
}
