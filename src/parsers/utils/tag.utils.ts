export function toWhitespaceMask(segment: string): string {
  return segment.replace(/[^\r\n]/g, " ");
}

export function sanitizeAttributes(raw: string): string {
  return raw
    .replace(/\{[^{}]*\}/g, (m) => toWhitespaceMask(m))
    .replace(/"[^"]*"/g, (m) => toWhitespaceMask(m))
    .replace(/'[^']*'/g, (m) => toWhitespaceMask(m));
}
