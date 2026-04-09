import * as vscode from 'vscode';
import { isMissing, signalsFromFields } from '../../parsers';
import { createDiagnostic, fieldRange } from '../utils';
import type { DiagnosticRule, RuleContext, RuleResult } from '../types';
import { GUIDE_REQUIRED, CHANGELOG_REQUIRED } from '../constants';

export class FrontmatterFieldsRule implements DiagnosticRule {
  validate(context: RuleContext): RuleResult {
    const { frontmatter, effectiveType, lines } = context;
    if (!frontmatter) return { diagnostics: [] };

    const diagnostics: Array<vscode.Diagnostic> = [];
    const { startLine, endLine, fields, fieldLines } = frontmatter;
    const fmRange = new vscode.Range(startLine, 0, endLine, 3);
    const range = (key: string) => fieldRange(lines, fieldLines, startLine, endLine, key);
    const f = fields as Record<string, unknown>;
    const { hasChangelog, hasGuide } = signalsFromFields(f);

    if (hasChangelog && hasGuide) {
      diagnostics.push(
        createDiagnostic(
          fmRange,
          'Frontmatter mixes guide fields (`description`, `order`, `category`) with changelog fields (`version`, `summary`, `published`, `date`). Use only one format.',
          vscode.DiagnosticSeverity.Error,
          'mixed-frontmatter-types'
        )
      );
    }

    if (effectiveType === 'guide') {
      this.validateGuide(f, fmRange, range, diagnostics);
    } else if (effectiveType === 'changelog') {
      this.validateChangelog(f, fmRange, range, diagnostics);
    } else if (isMissing(f, 'title')) {
      diagnostics.push(
        createDiagnostic(
          fmRange,
          'MDX frontmatter is missing a `title` field.',
          vscode.DiagnosticSeverity.Warning,
          'missing-field-title'
        )
      );
    }

    return { diagnostics };
  }

  private validateGuide(
    fields: Record<string, unknown>,
    fmRange: vscode.Range,
    range: (key: string) => vscode.Range,
    diagnostics: Array<vscode.Diagnostic>
  ): void {
    for (const key of GUIDE_REQUIRED) {
      if (isMissing(fields, key)) {
        diagnostics.push(
          createDiagnostic(
            fmRange,
            `Guide frontmatter is missing required field: \`${key}\`.`,
            vscode.DiagnosticSeverity.Error,
            `missing-field-${key}`
          )
        );
      }
    }

    if ('order' in fields && !isMissing(fields, 'order') && typeof fields.order !== 'number') {
      diagnostics.push(
        createDiagnostic(
          range('order'),
          '`order` must be a number (e.g., `order: 1`).',
          vscode.DiagnosticSeverity.Error,
          'invalid-field-type'
        )
      );
    }
  }

  private validateChangelog(
    fields: Record<string, unknown>,
    fmRange: vscode.Range,
    range: (key: string) => vscode.Range,
    diagnostics: Array<vscode.Diagnostic>
  ): void {
    for (const key of CHANGELOG_REQUIRED) {
      if (isMissing(fields, key)) {
        diagnostics.push(
          createDiagnostic(
            fmRange,
            `Changelog frontmatter is missing required field: \`${key}\`.`,
            vscode.DiagnosticSeverity.Error,
            `missing-field-${key}`
          )
        );
      }
    }

    if (
      'published' in fields &&
      !isMissing(fields, 'published') &&
      typeof fields.published !== 'boolean'
    ) {
      diagnostics.push(
        createDiagnostic(
          range('published'),
          '`published` must be a boolean (`true` or `false`).',
          vscode.DiagnosticSeverity.Error,
          'invalid-field-type'
        )
      );
    }

    const dateVal = fields.date;
    if (
      'date' in fields &&
      !isMissing(fields, 'date') &&
      typeof dateVal === 'string' &&
      !/^\d{4}-\d{2}-\d{2}$/.test(dateVal)
    ) {
      diagnostics.push(
        createDiagnostic(
          range("date"),
          '`date` must be in YYYY-MM-DD format (e.g., `"2026-04-09"`).',
          vscode.DiagnosticSeverity.Error,
          "invalid-date-format"
        )
      );
    }
  }
}
