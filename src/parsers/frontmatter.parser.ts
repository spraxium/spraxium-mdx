import type { FrontmatterResult } from './types';
import {
  FIELD_RE,
  ARRAY_ITEM_RE,
  stripInvisibles,
} from './utils';

export class FrontmatterParser {
  parse(lines: ReadonlyArray<string>): FrontmatterResult | null {
    const startLine = this.findOpeningFence(lines);
    if (startLine < 0) return null;

    const endLine = this.findClosingFence(lines, startLine);
    if (endLine < 0) return null;

    return this.parseFields(lines, startLine, endLine);
  }

  findOpeningFence(lines: ReadonlyArray<string>): number {
    for (let i = 0; i < lines.length; i++) {
      const normalized = stripInvisibles(lines[i]).trim();
      if (normalized === '') continue;
      return normalized === '---' ? i : -1;
    }
    return -1;
  }

  private findClosingFence(lines: ReadonlyArray<string>, startLine: number): number {
    for (let i = startLine + 1; i < lines.length; i++) {
      if (stripInvisibles(lines[i]).trim() === '---') return i;
    }
    return -1;
  }

  private parseFields(
    lines: ReadonlyArray<string>,
    startLine: number,
    endLine: number
  ): FrontmatterResult {
    const fields: Record<string, unknown> = {};
    const fieldLines = new Map<string, number>();
    let i = startLine + 1;

    while (i < endLine) {
      const line = stripInvisibles(lines[i]);
      const match = FIELD_RE.exec(line);

      if (match) {
        const key = match[1];
        const rawVal = match[2].trim();
        fieldLines.set(key, i);

        if (rawVal === '') {
          const items = this.parseMultilineArray(lines, i + 1, endLine);
          fields[key] = items.values;
          i = items.nextIndex;
          continue;
        }

        fields[key] = this.parseScalar(rawVal);
      }

      i++;
    }

    return { startLine, endLine, fields, fieldLines };
  }

  private parseMultilineArray(
    lines: ReadonlyArray<string>,
    startIndex: number,
    endLine: number
  ): { values: Array<string>; nextIndex: number } {
    const values: Array<string> = [];
    let i = startIndex;

    while (i < endLine && ARRAY_ITEM_RE.test(lines[i])) {
      values.push(
        lines[i]
          .replace(/^\s+-\s*/, '')
          .replace(/^['']|['']$/g, '')
          .trim()
      );
      i++;
    }

    return { values, nextIndex: i };
  }

  private parseScalar(raw: string): unknown {
    if (raw.startsWith('[') && raw.endsWith(']')) {
      return raw
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['']|['']$/g, ''))
        .filter(Boolean);
    }
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw === 'null' || raw === '~') return null;
    if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
    return raw.replace(/^[''](.*)['']$/, '$1');
  }
}

