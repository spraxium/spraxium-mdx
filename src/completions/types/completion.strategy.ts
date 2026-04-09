import type * as vscode from 'vscode';

export interface CompletionStrategy {
  provide(
    document: vscode.TextDocument,
    position: vscode.Position,
    before: string,
    multilineBefore: string
  ): Array<vscode.CompletionItem> | null;
}
