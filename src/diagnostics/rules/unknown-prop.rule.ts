import * as vscode from "vscode";
import type { TagParser } from "../../parsers";
import type { ComponentRegistry } from "../../registry";
import type { DiagnosticRule, RuleContext, RuleResult } from "../types";
import { createDiagnostic } from "../utils";

export class UnknownPropRule implements DiagnosticRule {
  constructor(
    private readonly tagParser: TagParser,
    private readonly registry: ComponentRegistry
  ) {}

  validate(context: RuleContext): RuleResult {
    const diagnostics: Array<vscode.Diagnostic> = [];
    const { document, text } = context;

    for (const tag of this.tagParser.findTags(text)) {
      const allowed = this.registry.getAllowedProps(tag.componentName);

      for (const prop of this.tagParser.findProps(tag)) {
        if (allowed.has(prop.propName)) continue;

        const startPos = document.positionAt(prop.startOffset);
        const endPos = document.positionAt(prop.endOffset);
        const component = this.registry.get(tag.componentName);
        const allowedList = component ? component.props.map((p) => `\`${p.name}\``).join(", ") : "";

        diagnostics.push(
          createDiagnostic(
            new vscode.Range(startPos, endPos),
            `Unknown prop \`${prop.propName}\` on <${tag.componentName}>. Allowed props: ${allowedList}.`,
            vscode.DiagnosticSeverity.Error,
            "unknown-component-prop"
          )
        );
      }
    }

    return { diagnostics };
  }
}
