import * as vscode from 'vscode';

export function applyTabWidth(): void {
  const spraxiumConfig = vscode.workspace.getConfiguration('spraxium.formatting');
  const tabWidth = spraxiumConfig.get<number>('tabWidth', 2);
  if (tabWidth < 1) return;

  for (const lang of ['[mdx]', '[markdown]']) {
    const langConfig = vscode.workspace.getConfiguration('', { languageId: lang.slice(1, -1) });
    const current = langConfig.get<number>('editor.tabSize');
    if (current !== tabWidth) {
      void langConfig.update('editor.tabSize', tabWidth, vscode.ConfigurationTarget.Global);
    }
  }
}
