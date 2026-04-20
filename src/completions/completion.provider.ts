import * as vscode from "vscode";
import type { CompletionStrategy } from "./types";
import { getMultilineBefore } from "./utils";

export class CompletionProvider implements vscode.CompletionItemProvider {
  constructor(private readonly strategies: Array<CompletionStrategy>) {}

  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.ProviderResult<Array<vscode.CompletionItem> | vscode.CompletionList> {
    const before = document.lineAt(position).text.substring(0, position.character);
    const multilineBefore = getMultilineBefore(document, position);

    for (const strategy of this.strategies) {
      const result = strategy.provide(document, position, before, multilineBefore);
      if (result && result.length > 0) return new vscode.CompletionList(result, true);
    }

    return [];
  }
}
