export const INVISIBLE_PREFIX_RE = /^[\uFEFF\u200B\u2060]+/;
export const FIELD_RE = /^[\s\u200B\u2060\uFEFF]*([A-Za-z][\w-]*)\s*:\s*(.*)$/;
export const ARRAY_ITEM_RE = /^\s+-/;

export function stripInvisibles(value: string): string {
  return value.replace(INVISIBLE_PREFIX_RE, "");
}
