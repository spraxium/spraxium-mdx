import type { DocType } from "../types";

const CHANGELOG_SIGNALS = new Set(["version", "summary", "published", "date"]);
const GUIDE_SIGNALS = new Set(["description", "order", "category"]);

export function signalsFromFields(fields: Readonly<Record<string, unknown>>): {
  hasChangelog: boolean;
  hasGuide: boolean;
} {
  const keys = Object.keys(fields);
  return {
    hasChangelog: keys.some((k) => CHANGELOG_SIGNALS.has(k)),
    hasGuide: keys.some((k) => GUIDE_SIGNALS.has(k)),
  };
}

export function detectTypeFromPath(fsPath: string): DocType | null {
  const p = fsPath.replace(/\\/g, "/");
  if (/\/changelogs\/[^/]+\.mdx?$/i.test(p) && !/\/(content\/docs|docs\/content)\//.test(p)) {
    return "changelog";
  }
  if (/\/(content\/docs|docs\/content|guides?\/)[^/]/i.test(p)) return "guide";
  return null;
}

export function resolveDocType(
  fields: Readonly<Record<string, unknown>>,
  fsPath: string
): DocType | null {
  const { hasChangelog, hasGuide } = signalsFromFields(fields);
  if (hasChangelog && !hasGuide) return "changelog";
  if (hasGuide && !hasChangelog) return "guide";
  return detectTypeFromPath(fsPath);
}

export function isMissing(fields: Readonly<Record<string, unknown>>, key: string): boolean {
  if (!(key in fields)) return true;
  const v = fields[key];
  return v === null || v === "" || (Array.isArray(v) && v.length === 0);
}
