import type * as vscode from "vscode";
import type { DocType, FrontmatterResult } from "../../parsers/types";

export interface RuleContext {
  readonly document: vscode.TextDocument;
  readonly lines: ReadonlyArray<string>;
  readonly text: string;
  readonly uriStr: string;
  readonly frontmatter: FrontmatterResult | null;
  readonly effectiveType: DocType | null;
}

export interface RuleResult {
  readonly diagnostics: Array<vscode.Diagnostic>;
  readonly peersToRevalidate?: Array<string>;
}

export interface DiagnosticRule {
  validate(context: RuleContext): RuleResult;
  removeUri?(uriStr: string): void;
}
