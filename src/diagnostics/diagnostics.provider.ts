import * as vscode from "vscode";
import { FrontmatterParser, resolveDocType } from "../parsers";
import type { DiagnosticRule, RuleContext } from "./types";

export class DiagnosticsProvider {
  private static readonly SOURCE = "spraxium-mdx";

  private readonly collection: vscode.DiagnosticCollection;
  private readonly debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly docCache = new Map<string, vscode.TextDocument>();
  private readonly parser: FrontmatterParser;

  constructor(
    private readonly rules: Array<DiagnosticRule>,
    parser?: FrontmatterParser
  ) {
    this.collection = vscode.languages.createDiagnosticCollection(DiagnosticsProvider.SOURCE);
    this.parser = parser ?? new FrontmatterParser();
  }

  register(context: vscode.ExtensionContext): void {
    context.subscriptions.push(
      this.collection,
      vscode.workspace.onDidOpenTextDocument((doc) => {
        if (!this.isRelevant(doc)) return;
        this.docCache.set(doc.uri.toString(), doc);
        this.validate(doc);
      }),
      vscode.workspace.onDidChangeTextDocument((e) => {
        if (!this.isRelevant(e.document)) return;
        this.docCache.set(e.document.uri.toString(), e.document);
        this.scheduleValidate(e.document);
      }),
      vscode.workspace.onDidCloseTextDocument((doc) => {
        const uriStr = doc.uri.toString();
        const pending = this.debounceTimers.get(uriStr);
        if (pending !== undefined) {
          clearTimeout(pending);
          this.debounceTimers.delete(uriStr);
        }
        this.collection.delete(doc.uri);
        this.docCache.delete(uriStr);
        for (const rule of this.rules) rule.removeUri?.(uriStr);
      })
    );

    for (const doc of vscode.workspace.textDocuments) {
      if (!this.isRelevant(doc)) continue;
      this.docCache.set(doc.uri.toString(), doc);
      this.validate(doc);
    }

    void this.scanWorkspace();
  }

  private scheduleValidate(doc: vscode.TextDocument): void {
    const key = doc.uri.toString();
    const existing = this.debounceTimers.get(key);
    if (existing !== undefined) clearTimeout(existing);
    this.debounceTimers.set(
      key,
      setTimeout(() => {
        this.debounceTimers.delete(key);
        this.validate(doc);
      }, 400)
    );
  }

  private async scanWorkspace(): Promise<void> {
    const uris = await vscode.workspace.findFiles("**/*.mdx", "**/node_modules/**");
    for (const uri of uris) {
      try {
        const doc = await vscode.workspace.openTextDocument(uri);
        this.docCache.set(doc.uri.toString(), doc);
        this.validate(doc);
      } catch {
        // skip unreadable files
      }
    }
  }

  private validate(doc: vscode.TextDocument): void {
    if (!this.isRelevant(doc)) return;

    const text = doc.getText();
    const lines = text.split(/\r?\n/);
    const uriStr = doc.uri.toString();

    const frontmatter = this.parser.parse(lines);
    const effectiveType = frontmatter
      ? resolveDocType(frontmatter.fields as Record<string, unknown>, doc.uri.fsPath)
      : null;

    const context: RuleContext = {
      document: doc,
      lines,
      text,
      uriStr,
      frontmatter,
      effectiveType,
    };

    const allDiagnostics: Array<vscode.Diagnostic> = [];
    const peersToRevalidate = new Set<string>();

    // Presence rule runs first: if frontmatter is missing/unclosed, skip field-level rules
    const presenceRule = this.rules[0];
    if (presenceRule) {
      const result = presenceRule.validate(context);
      allDiagnostics.push(...result.diagnostics);

      if (!frontmatter) {
        for (let i = 1; i < this.rules.length; i++) {
          this.rules[i].removeUri?.(uriStr);
        }
        this.collection.set(doc.uri, allDiagnostics);
        return;
      }
    }

    for (let i = 1; i < this.rules.length; i++) {
      const result = this.rules[i].validate(context);
      allDiagnostics.push(...result.diagnostics);
      if (result.peersToRevalidate) {
        for (const peer of result.peersToRevalidate) peersToRevalidate.add(peer);
      }
    }

    this.collection.set(doc.uri, allDiagnostics);

    for (const peerUri of peersToRevalidate) {
      const peer = this.docCache.get(peerUri);
      if (peer) {
        this.scheduleValidate(peer);
        continue;
      }

      void vscode.workspace.openTextDocument(vscode.Uri.parse(peerUri)).then(
        (peerDoc) => {
          this.docCache.set(peerUri, peerDoc);
          this.scheduleValidate(peerDoc);
        },
        () => {
          // nah... ignore unreadable peers
        }
      );
    }
  }

  private isRelevant(doc: vscode.TextDocument | { uri: vscode.Uri }): boolean {
    if (doc.uri.scheme !== "file") return false;
    return doc.uri.fsPath.toLowerCase().endsWith(".mdx");
  }

  dispose(): void {
    this.collection.dispose();
    for (const t of this.debounceTimers.values()) clearTimeout(t);
  }
}
