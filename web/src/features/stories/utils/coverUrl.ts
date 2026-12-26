export function buildCoverUrl(
  baseUrl: string,
  key: string,
): string | undefined {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    return undefined;
  }
  if (
    base.protocol !== "https:" ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    return undefined;
  }

  const segments = key.split("/");
  if (
    !key.endsWith(".webp") ||
    segments.some((part) => !part || part === "." || part === "..")
  ) {
    return undefined;
  }

  return `${base.href.replace(/\/+$/, "")}/${segments.map(encodeURIComponent).join("/")}`;
}
