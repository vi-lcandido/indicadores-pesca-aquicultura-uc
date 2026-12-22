export function sanitizeText(text: unknown): string {
  return String(text)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

export function cleanSpaces(text: string): string {
  return text.split(/\s+/).filter(Boolean).join(" ");
}
