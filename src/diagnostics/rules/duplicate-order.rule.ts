import * as path from 'node:path';
import * as vscode from 'vscode';
import { createDiagnostic, fieldRange } from '../utils';
import type { DiagnosticRule, RuleContext, RuleResult } from '../types';

export class DuplicateOrderRule implements DiagnosticRule {
  private readonly orderIndex = new Map<string, Set<string>>();
  private readonly orderByUri = new Map<string, string>();

  validate(context: RuleContext): RuleResult {
    const { frontmatter, effectiveType, uriStr, document, lines } = context;
    const previousOrderKey = this.orderByUri.get(uriStr);
    const previousPeers = previousOrderKey
      ? [...(this.orderIndex.get(previousOrderKey) ?? new Set<string>())].filter(
          (u) => u !== uriStr
        )
      : [];

    if (previousOrderKey) {
      const previousSet = this.orderIndex.get(previousOrderKey);
      if (previousSet) {
        previousSet.delete(uriStr);
        if (previousSet.size === 0) this.orderIndex.delete(previousOrderKey);
      }
    }

    if (!frontmatter || effectiveType !== 'guide') {
      this.orderByUri.delete(uriStr);
      return previousOrderKey
        ? { diagnostics: [], peersToRevalidate: previousPeers }
        : { diagnostics: [] };
    }

    const order = (frontmatter.fields as Record<string, unknown>).order;
    if (typeof order !== 'number') {
      this.orderByUri.delete(uriStr);
      return previousOrderKey
        ? { diagnostics: [], peersToRevalidate: previousPeers }
        : { diagnostics: [] };
    }

    const diagnostics: Array<vscode.Diagnostic> = [];
    const peersToRevalidate: Array<string> = [];
    const dir = path.dirname(document.uri.fsPath);
    const orderKey = `${dir}::${order}`;
    const existing = this.orderIndex.get(orderKey) ?? new Set<string>();
    existing.add(uriStr);
    this.orderIndex.set(orderKey, existing);
    this.orderByUri.set(uriStr, orderKey);

    const others = [...existing].filter((u) => u !== uriStr);
    if (others.length > 0) {
      const names = others.map((u) => {
        try {
          return path.basename(vscode.Uri.parse(u).fsPath);
        } catch {
          return u;
        }
      });
      diagnostics.push(
        createDiagnostic(
          fieldRange(
            lines,
            frontmatter.fieldLines,
            frontmatter.startLine,
            frontmatter.endLine,
            'order'
          ),
          `Another guide in this section already uses \`order: ${order}\` (${names.join(', ')}). Each guide must have a unique order within its section.`,
          vscode.DiagnosticSeverity.Warning,
          'duplicate-order'
        )
      );
    }

    if (previousOrderKey && previousOrderKey !== orderKey) {
      peersToRevalidate.push(...previousPeers);
    }

    if (previousOrderKey !== orderKey) {
      peersToRevalidate.push(...others);
    }

    return { diagnostics, peersToRevalidate: [...new Set(peersToRevalidate)] };
  }

  removeUri(uriStr: string): void {
    const orderKey = this.orderByUri.get(uriStr);
    if (orderKey) {
      const set = this.orderIndex.get(orderKey);
      if (set) {
        set.delete(uriStr);
        if (set.size === 0) this.orderIndex.delete(orderKey);
      }
      this.orderByUri.delete(uriStr);
      return;
    }

    for (const [key, set] of this.orderIndex) {
      set.delete(uriStr);
      if (set.size === 0) this.orderIndex.delete(key);
    }
  }
}
