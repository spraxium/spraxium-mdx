import * as vscode from "vscode";
import type { FrontmatterParser } from "../../parsers";
import type { DiagnosticRule, RuleContext, RuleResult } from "../types";
import { createDiagnostic } from "../utils";

export class FrontmatterPresenceRule implements DiagnosticRule {
  constructor(private readonly parser: FrontmatterParser) {}

  validate(context: RuleContext): RuleResult {
    const { lines, frontmatter } = context;
    if (frontmatter) return { diagnostics: [] };

    const startLine = this.parser.findOpeningFence(lines);

    if (startLine === -1) {
      return {
        diagnostics: [
          createDiagnostic(
            new vscode.Range(0, 0, 0, lines[0]?.length ?? 0),
            "MDX file is missing a frontmatter block. Add `---` at the top with at least a `title` field.",
            vscode.DiagnosticSeverity.Error,
            "missing-frontmatter"
          ),
        ],
      };
    }

    return {
      diagnostics: [
        createDiagnostic(
          new vscode.Range(startLine, 0, startLine, 3),
          "Frontmatter block is not closed. Add a closing `---` line.",
          vscode.DiagnosticSeverity.Error,
          "unclosed-frontmatter"
        ),
      ],
    };
  }
}
