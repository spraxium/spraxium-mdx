import * as vscode from "vscode";

const SOURCE = "spraxium-mdx";

export function createDiagnostic(
  range: vscode.Range,
  message: string,
  severity: vscode.DiagnosticSeverity,
  code: string
): vscode.Diagnostic {
  const d = new vscode.Diagnostic(range, message, severity);
  d.source = SOURCE;
  d.code = code;
  return d;
}

export function fieldRange(
  lines: ReadonlyArray<string>,
  fieldLines: ReadonlyMap<string, number>,
  startLine: number,
  endLine: number,
  key: string
): vscode.Range {
  const lineNum = fieldLines.get(key) ?? Math.min(startLine + 1, endLine);
  const lineText = lines[lineNum] ?? "";
  const col = lineText.indexOf(key);
  return new vscode.Range(lineNum, col >= 0 ? col : 0, lineNum, lineText.trimEnd().length);
}
