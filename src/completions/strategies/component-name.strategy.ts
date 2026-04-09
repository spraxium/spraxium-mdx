import * as vscode from "vscode";
import type { ComponentRegistry } from "../../registry";
import type { CompletionStrategy } from "../types";

export class ComponentNameStrategy implements CompletionStrategy {
  private readonly inQuotedPropRe: RegExp;
  private readonly insideTagRe: RegExp;

  constructor(private readonly registry: ComponentRegistry) {
    const pattern = registry.names.join("|");
    this.inQuotedPropRe = new RegExp(`<(?:${pattern})[^<>]*\\b\\w+\\s*=\\s*[''][^'']*$`);
    this.insideTagRe = new RegExp(`<(${pattern})[^<>]*$`);
  }

  provide(
    _document: vscode.TextDocument,
    position: vscode.Position,
    before: string,
    multilineBefore: string
  ): Array<vscode.CompletionItem> | null {
    const afterAngle = before.match(/<([A-Za-z][a-zA-Z]*)?$/);
    if (!afterAngle) return null;

    const angleIndex = before.lastIndexOf("<");
    const prevChar = angleIndex > 0 ? before[angleIndex - 1] : "";
    const likelyTagStart = angleIndex === 0 || /[\s([{]/.test(prevChar);
    const insideTag = this.insideTagRe.test(multilineBefore);
    const insideQuoted = this.inQuotedPropRe.test(multilineBefore);

    if (!likelyTagStart || insideTag || insideQuoted) return null;

    const replaceStart = new vscode.Position(position.line, angleIndex);
    const replaceRange = new vscode.Range(replaceStart, position);

    return this.registry.all.map((component) => {
      const item = new vscode.CompletionItem(component.name, vscode.CompletionItemKind.Class);
      item.detail = "Spraxium MDX Component";
      item.documentation = new vscode.MarkdownString(
        `${component.description}\n\n**Props:** ${component.props.map((p) => `\`${p.name}\``).join(", ")}`
      );
      item.insertText = this.toStableInsertText(component.snippet);
      item.filterText = `<${component.name}`;
      item.sortText = `0_${component.name}`;
      item.range = replaceRange;
      return item;
    });
  }

  private toStableInsertText(snippet: string): string {
    let text = snippet;

    text = text.replace(/\$\{\d+\}/g, "");
    text = text.replace(/\$(?!0\b)\d+/g, "");

    let previous = "";
    while (text !== previous) {
      previous = text;
      text = text.replace(
        /\$\{\d+\|([^}]*)\|\}/g,
        (_full, choices: string) => choices.split(",")[0] ?? ""
      );
      text = text.replace(/\$\{\d+:([^{}]*)\}/g, "$1");
    }

    return text.replace(/\$0/g, "");
  }
}
