import * as vscode from "vscode";
import type { TagParser } from "../../parsers";
import type { ComponentRegistry } from "../../registry";
import type { DiagnosticRule, RuleContext, RuleResult } from "../types";
import { createDiagnostic } from "../utils";

export class UnclosedTagRule implements DiagnosticRule {
  private readonly closeRe: RegExp;
  private readonly nonSelfClosingNames: ReadonlySet<string>;

  constructor(
    private readonly tagParser: TagParser,
    registry: ComponentRegistry
  ) {
    const names = registry.all.filter((c) => !c.selfClosing).map((c) => c.name);
    this.nonSelfClosingNames = new Set(names);
    this.closeRe = new RegExp(`<\\/(${names.join("|")})>`, "g");
  }

  validate(context: RuleContext): RuleResult {
    const { document, text } = context;
    const diagnostics: Array<vscode.Diagnostic> = [];

    const opens = new Map<string, Array<number>>();
    for (const tag of this.tagParser.findTags(text)) {
      if (!this.nonSelfClosingNames.has(tag.componentName)) continue;
      if (tag.fullMatch.endsWith("/>")) continue;
      const existing = opens.get(tag.componentName) ?? [];
      existing.push(tag.tagIndex);
      opens.set(tag.componentName, existing);
    }

    const closes = new Map<string, number>();
    this.closeRe.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = this.closeRe.exec(text)) !== null) {
      const name = m[1] as string;
      closes.set(name, (closes.get(name) ?? 0) + 1);
    }

    for (const [name, offsets] of opens) {
      const closeCount = closes.get(name) ?? 0;
      for (let i = closeCount; i < offsets.length; i++) {
        const offset = offsets[i] as number;
        const pos = document.positionAt(offset);
        const endPos = document.positionAt(offset + 1 + name.length);
        diagnostics.push(
          createDiagnostic(
            new vscode.Range(pos, endPos),
            `<${name}> is missing a closing </${name}>.`,
            vscode.DiagnosticSeverity.Error,
            "unclosed-tag"
          )
        );
      }
    }

    return { diagnostics };
  }
}
