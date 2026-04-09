import * as path from "node:path";
import * as vscode from "vscode";
import type { DiagnosticRule, RuleContext, RuleResult } from "../types";
import { createDiagnostic, fieldRange } from "../utils";

export class DuplicateTitleRule implements DiagnosticRule {
  private readonly titleIndex = new Map<string, Set<string>>();
  private readonly titleByUri = new Map<string, string>();

  validate(context: RuleContext): RuleResult {
    const { frontmatter, uriStr, lines } = context;
    if (!frontmatter) return { diagnostics: [] };

    const diagnostics: Array<vscode.Diagnostic> = [];
    const peersToRevalidate: Array<string> = [];
    const { fields, fieldLines, startLine, endLine } = frontmatter;
    const config = vscode.workspace.getConfiguration("spraxium.lint");
    const previousTitleKey = this.titleByUri.get(uriStr);
    const previousPeers = previousTitleKey
      ? [...(this.titleIndex.get(previousTitleKey) ?? new Set<string>())].filter(
          (u) => u !== uriStr
        )
      : [];

    if (previousTitleKey) {
      const previousSet = this.titleIndex.get(previousTitleKey);
      if (previousSet) {
        previousSet.delete(uriStr);
        if (previousSet.size === 0) this.titleIndex.delete(previousTitleKey);
      }
    }

    const duplicateTitlesEnabled = config.get<boolean>("duplicateTitles", true);

    const titleVal = (fields as Record<string, unknown>).title;
    const title = typeof titleVal === "string" ? titleVal : null;
    const titleKey = title?.toLowerCase();

    if (titleKey && title) {
      const existing = this.titleIndex.get(titleKey) ?? new Set<string>();
      existing.add(uriStr);
      this.titleIndex.set(titleKey, existing);

      if (duplicateTitlesEnabled) {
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
              fieldRange(lines, fieldLines, startLine, endLine, "title"),
              `Title '${title}' is already used in: ${names.join(", ")}. Set \`spraxium.lint.duplicateTitles\` to \`false\` to disable this check.`,
              vscode.DiagnosticSeverity.Warning,
              "duplicate-title"
            )
          );
        }

        if (previousTitleKey !== titleKey) {
          peersToRevalidate.push(...others);
        }

        if (previousTitleKey && previousTitleKey !== titleKey) {
          peersToRevalidate.push(...previousPeers);
        }
      }

      this.titleByUri.set(uriStr, titleKey);
    } else {
      this.titleByUri.delete(uriStr);
      if (duplicateTitlesEnabled && previousTitleKey) {
        peersToRevalidate.push(...previousPeers);
      }
    }

    return { diagnostics, peersToRevalidate: [...new Set(peersToRevalidate)] };
  }

  removeUri(uriStr: string): void {
    const titleKey = this.titleByUri.get(uriStr);
    if (titleKey) {
      const set = this.titleIndex.get(titleKey);
      if (set) {
        set.delete(uriStr);
        if (set.size === 0) this.titleIndex.delete(titleKey);
      }
      this.titleByUri.delete(uriStr);
      return;
    }

    for (const [key, set] of this.titleIndex) {
      set.delete(uriStr);
      if (set.size === 0) this.titleIndex.delete(key);
    }
  }
}
