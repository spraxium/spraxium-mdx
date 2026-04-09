import type { ComponentRegistry } from '../registry';
import type { TagMatch, PropMatch } from './types';
import { sanitizeAttributes } from './utils';

export class TagParser {
  private readonly tagRe: RegExp;
  private readonly propRe = /(?:^|[\s\r\n])([A-Za-z_][\w-]*)\s*(?==|(?=[\s\r\n/>]))/g;

  constructor(registry: ComponentRegistry) {
    this.tagRe = new RegExp(`<(${registry.names.join('|')})\\b([\\s\\S]*?)>`, 'g');
  }

  findTags(text: string): Array<TagMatch> {
    const results: Array<TagMatch> = [];
    this.tagRe.lastIndex = 0;

    let match: RegExpExecArray | null;
    while ((match = this.tagRe.exec(text)) !== null) {
      results.push({
        componentName: match[1],
        tagIndex: match.index,
        attrsRaw: match[2] ?? '',
        fullMatch: match[0],
      });
    }

    return results;
  }

  findProps(tag: TagMatch): Array<PropMatch> {
    const results: Array<PropMatch> = [];
    const sanitized = sanitizeAttributes(tag.attrsRaw);
    const attrsStart = tag.tagIndex + tag.fullMatch.indexOf(tag.attrsRaw);

    this.propRe.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = this.propRe.exec(sanitized)) !== null) {
      const propName = match[1];
      if (!propName) continue;

      const token = match[0];
      const nameOffset = token.lastIndexOf(propName);
      const startOffset = attrsStart + match.index + Math.max(0, nameOffset);

      results.push({
        propName,
        startOffset,
        endOffset: startOffset + propName.length,
      });
    }

    return results;
  }
}

