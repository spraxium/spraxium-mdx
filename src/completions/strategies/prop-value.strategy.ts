import * as vscode from 'vscode';
import type { ComponentRegistry } from '../../registry';
import type { CompletionStrategy } from '../types';

export class PropValueStrategy implements CompletionStrategy {
  private readonly insideTagRe: RegExp;
  private readonly propValueRe: RegExp;

  constructor(private readonly registry: ComponentRegistry) {
    const pattern = registry.names.join('|');
    this.insideTagRe = new RegExp(`<(${pattern})[^<>]*$`);
    this.propValueRe = new RegExp(`<(?:${pattern})[^<>]*\\s(\\w+)=['"]([^'"]*)\$`);
  }

  provide(
    _document: vscode.TextDocument,
    position: vscode.Position,
    before: string,
    multilineBefore: string
  ): Array<vscode.CompletionItem> | null {
    const propValueMatch = this.propValueRe.exec(multilineBefore);
    if (!propValueMatch) return null;

    const tagMatch = this.insideTagRe.exec(multilineBefore);
    if (!tagMatch) return null;

    const componentName = tagMatch[1];
    const propName = propValueMatch[1];
    const component = this.registry.get(componentName);
    if (!component) return null;

    const prop = component.props.find((p) => p.name === propName);
    if (!prop?.values) return null;

    const beforeMatch = before.match(/\b\w+=['"]([^'"]*)$/);
    const valueFragment = beforeMatch?.[1] ?? propValueMatch[2] ?? '';
    const replaceRange = new vscode.Range(
      new vscode.Position(position.line, position.character - valueFragment.length),
      position
    );

    return prop.values.map((value) => {
      const item = new vscode.CompletionItem(value, vscode.CompletionItemKind.EnumMember);
      item.detail = `${componentName}.${propName}`;
      if (prop.default === value) {
        item.detail += ' (default)';
        item.preselect = true;
      }
      item.range = replaceRange;
      return item;
    });
  }
}
