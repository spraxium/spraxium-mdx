import * as vscode from "vscode";
import { CompletionProvider } from "./completions";
import {
  ComponentNameStrategy,
  PropNameStrategy,
  PropValueStrategy,
} from "./completions/strategies";
import { MDX_SELECTOR } from "./constants";
import { DiagnosticsProvider } from "./diagnostics";
import {
  DuplicateOrderRule,
  DuplicateTitleRule,
  FrontmatterFieldsRule,
  FrontmatterPresenceRule,
  UnclosedTagRule,
  UnknownPropRule,
} from "./diagnostics/rules";
import { HoverProvider } from "./hovers";
import { FrontmatterParser, TagParser } from "./parsers";
import { ComponentRegistry } from "./registry";
import { applyTabWidth } from "./utils";

export function activate(context: vscode.ExtensionContext): void {
  const registry = new ComponentRegistry();
  const frontmatterParser = new FrontmatterParser();
  const tagParser = new TagParser(registry);

  const completionProvider = new CompletionProvider([
    new PropValueStrategy(registry),
    new PropNameStrategy(registry),
    new ComponentNameStrategy(registry),
  ]);

  const diagnosticsProvider = new DiagnosticsProvider(
    [
      new FrontmatterPresenceRule(frontmatterParser),
      new FrontmatterFieldsRule(),
      new DuplicateTitleRule(),
      new DuplicateOrderRule(),
      new UnknownPropRule(tagParser, registry),
      new UnclosedTagRule(tagParser, registry),
    ],
    frontmatterParser
  );

  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      MDX_SELECTOR,
      completionProvider,
      "<",
      " ",
      '"',
      "'"
    ),
    vscode.languages.registerHoverProvider(MDX_SELECTOR, new HoverProvider(registry))
  );

  applyTabWidth();
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("spraxium.formatting.tabWidth")) applyTabWidth();
    })
  );

  diagnosticsProvider.register(context);
}

export function deactivate(): void {}
