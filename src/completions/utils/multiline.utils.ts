import type * as vscode from "vscode";

export function getMultilineBefore(
  document: vscode.TextDocument,
  position: vscode.Position
): string {
  const startLine = Math.max(0, position.line - 4);
  const lines: Array<string> = [];
  for (let i = startLine; i <= position.line; i++) {
    const lineText = document.lineAt(i).text;
    lines.push(i === position.line ? lineText.substring(0, position.character) : lineText);
  }
  return lines.join("\n");
}
