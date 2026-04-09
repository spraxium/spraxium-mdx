import type * as vscode from "vscode";

export const MDX_SELECTOR: vscode.DocumentSelector = [
  { language: "mdx", scheme: "file" },
  { language: "mdx", scheme: "untitled" },
  { language: "markdown", scheme: "file" },
  { language: "markdown", scheme: "untitled" },
];
