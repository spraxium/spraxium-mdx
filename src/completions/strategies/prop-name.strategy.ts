import * as vscode from "vscode";
import type { ComponentRegistry } from "../../registry";
import type { CompletionStrategy } from "../types";

export class PropNameStrategy implements CompletionStrategy {
  private readonly insideTagRe: RegExp;

  constructor(private readonly registry: ComponentRegistry) {
    const pattern = registry.names.join("|");
    this.insideTagRe = new RegExp(`<(${pattern})[^<>]*$`);
  }

  provide(
    document: vscode.TextDocument,
    position: vscode.Position,
    before: string,
    multilineBefore: string
  ): Array<vscode.CompletionItem> | null {
    const insideTagMatch = this.insideTagRe.exec(multilineBefore);
    if (!insideTagMatch) return null;

    const tagContent = multilineBefore.slice(multilineBefore.lastIndexOf("<"));
    const openSingle = (tagContent.match(/'/g) ?? []).length % 2 === 1;
    const openDouble = (tagContent.match(/"/g) ?? []).length % 2 === 1;
    if (openSingle || openDouble) return null;

    const lastChar = before.trimEnd().slice(-1);
    if (lastChar !== " " && lastChar !== "\t" && !/\w/.test(lastChar)) {
      return null;
    }

    const componentName = insideTagMatch[1];
    const component = this.registry.get(componentName);
    if (!component) return null;

    const usedProps = this.findAlreadyUsedProps(document, position);
    const propFragmentMatch = before.match(/(\w*)$/);
    const propFragment = propFragmentMatch?.[1] ?? "";
    const replaceRange = new vscode.Range(
      new vscode.Position(position.line, position.character - propFragment.length),
      position
    );

    return component.props
      .filter((p) => !usedProps.has(p.name))
      .map((prop) => {
        const item = new vscode.CompletionItem(prop.name, vscode.CompletionItemKind.Property);
        const requiredTag = prop.required ? " *(required)*" : "";
        const defaultTag = prop.default !== undefined ? ` (default: \`'${prop.default}'\`)` : "";

        item.detail = prop.type;
        item.documentation = new vscode.MarkdownString(
          `${prop.description}${requiredTag}${defaultTag}`
        );
        item.sortText = prop.required ? `0_${prop.name}` : `1_${prop.name}`;

        const isBoolean = prop.type === "boolean" && !prop.values && prop.default === undefined;
        const initialValue = prop.default ?? prop.values?.[0] ?? "";
        item.insertText = isBoolean ? prop.name : `${prop.name}='${initialValue}'`;

        item.range = replaceRange;

        return item;
      });
  }

  private findAlreadyUsedProps(
    document: vscode.TextDocument,
    position: vscode.Position
  ): Set<string> {
    const used = new Set<string>();
    const startLine = Math.max(0, position.line - 4);
    const lines: Array<string> = [];
    for (let i = startLine; i <= position.line; i++) {
      const lineText = document.lineAt(i).text;
      lines.push(i === position.line ? lineText.substring(0, position.character) : lineText);
    }
    const buf = lines.join("\n");

    let tagStartIdx = -1;
    for (const name of this.registry.names) {
      const idx = buf.lastIndexOf(`<${name}`);
      if (idx > tagStartIdx) tagStartIdx = idx;
    }
    if (tagStartIdx === -1) return used;

    const tagContent = buf.slice(tagStartIdx);
    const propRe = /\b(\w+)\s*=/g;
    let match: RegExpExecArray | null;
    while ((match = propRe.exec(tagContent)) !== null) {
      used.add(match[1]);
    }
    return used;
  }
}
