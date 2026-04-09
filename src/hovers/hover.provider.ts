import * as vscode from "vscode";
import type { ComponentDefinition, ComponentRegistry } from "../registry";

export class HoverProvider implements vscode.HoverProvider {
  private readonly componentPattern: RegExp;

  constructor(private readonly registry: ComponentRegistry) {
    this.componentPattern = new RegExp(`<(?:${registry.names.join("|")})`);
  }

  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.ProviderResult<vscode.Hover> {
    const wordRange = document.getWordRangeAtPosition(position, /[A-Z][a-zA-Z]*/);
    if (!wordRange) return undefined;

    const word = document.getText(wordRange);
    const component = this.registry.get(word);
    if (!component) return undefined;

    const lineText = document.lineAt(position).text;
    const contextBefore = lineText.substring(0, wordRange.start.character);
    const isTagContext =
      contextBefore.endsWith("<") ||
      contextBefore.endsWith("</") ||
      this.componentPattern.test(contextBefore);

    if (!isTagContext) return undefined;

    return new vscode.Hover(this.buildContent(component), wordRange);
  }

  private buildContent(component: ComponentDefinition): vscode.MarkdownString {
    const md = new vscode.MarkdownString("", true);
    md.isTrusted = false;
    md.supportHtml = false;

    md.appendMarkdown(`**\`<${component.name}>\`** Spraxium MDX Component\n\n`);
    md.appendMarkdown(`${component.description}\n\n`);

    if (component.parent) {
      md.appendMarkdown(`> *Must be inside* \`<${component.parent}>\`\n\n`);
    }

    if (component.props.length > 0) {
      md.appendMarkdown("**Props**\n\n");
      for (const prop of component.props) {
        const required = prop.required ? " *(required)*" : "";
        const defaultVal = prop.default !== undefined ? ` (default: \`'${prop.default}'\`)` : "";
        md.appendMarkdown(`▸ \`${prop.name}\` · \`${prop.type}\`${required}${defaultVal}  \n`);
        md.appendMarkdown(`&nbsp;&nbsp;${prop.description}\n\n`);
      }
    }

    const children = this.registry.getChildren(component.name);
    if (children.length > 0) {
      md.appendMarkdown("**Children**\n\n");
      for (const child of children) {
        md.appendMarkdown(`▸ \`<${child.name}>\` ${child.description}\n\n`);
      }
    }

    md.appendMarkdown("**Usage**\n\n");
    md.appendCodeblock(this.buildUsageMdx(component), "mdx");

    return md;
  }

  private buildUsageMdx(component: ComponentDefinition): string {
    const children = this.registry.getChildren(component.name);
    if (children.length > 0) {
      const childLines = children.map((child) => {
        const childProps = child.props.filter((p) => p.required);
        const propsStr = childProps.map((p) => `${p.name}='...'`).join(" ");
        return `  <${child.name}${propsStr ? ` ${propsStr}` : ""}>\n    ...\n  </${child.name}>`;
      });

      const ownProps = component.props.filter((p) => p.required);
      const firstEnum = component.props.find((p) => p.values);
      const propParts: Array<string> = [];
      for (const p of ownProps) propParts.push(`${p.name}='...'`);
      if (firstEnum?.values) propParts.push(`${firstEnum.name}='${firstEnum.values[0]}'`);
      const propsStr = propParts.length > 0 ? ` ${propParts.join(" ")}` : "";

      return `<${component.name}${propsStr}>\n${childLines.join("\n")}\n</${component.name}>`;
    }

    if (component.parent) {
      const ownProps = component.props.filter((p) => p.required);
      const firstEnum = component.props.find((p) => p.values);
      const propParts: Array<string> = [];
      for (const p of ownProps) propParts.push(`${p.name}='...'`);
      if (firstEnum?.values) propParts.push(`${firstEnum.name}='${firstEnum.values[0]}'`);
      const propsStr = propParts.length > 0 ? ` ${propParts.join(" ")}` : "";

      return `<${component.parent}>\n  <${component.name}${propsStr}>\n    Content goes here\n  </${component.name}>\n</${component.parent}>`;
    }

    const requiredProps = component.props.filter((p) => p.required);
    const firstEnumProp = component.props.find((p) => p.values);
    const propParts: Array<string> = [];

    for (const prop of requiredProps) {
      propParts.push(`${prop.name}='/path/or/value'`);
    }
    if (firstEnumProp?.values) {
      propParts.push(`${firstEnumProp.name}='${firstEnumProp.values[0]}'`);
    }

    const propsStr = propParts.length > 0 ? ` ${propParts.join(" ")}` : "";

    return component.selfClosing
      ? `<${component.name}${propsStr} />`
      : `<${component.name}${propsStr}>\n  Content goes here\n</${component.name}>`;
  }
}
