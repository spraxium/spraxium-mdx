<div align="center">
  <img src=".github/assets/logo.png" alt="Spraxium MDX" width="200" />

  ## Spraxium MDX
</div>

VS Code extension with syntax highlighting, autocomplete, hover docs, and diagnostics for **22 Spraxium MDX components**.

## Features

**Syntax Highlighting** — component names, prop names, string values, and frontmatter keys are each given a distinct color in any `.mdx` or `.md` file.

**Autocomplete** — type `<` to insert any component with a full snippet. Inside a tag, get prop name suggestions (required first) and enum value completions inside quoted props.

**Hover Documentation** — hover over a component name to see its description, full props list, and a usage snippet.

**Diagnostics** — real-time linting for missing/malformed frontmatter, required field checks, unknown props, duplicate titles, and duplicate `order` values across guides.

**Snippets** — prefixed with `sx-` for all 22 components plus changelog and guide frontmatter templates.

## Components

### Content

| Component | Props | Description |
|-----------|-------|-------------|
| `<Callout>` | `tone`, `title` | Info/success/warning callout box |
| `<Banner>` | `src`\*, `alt`, `caption`, `maxWidth`, `maxHeight` | Full-width hero image |
| `<Image>` | `src`\*, `alt`, `caption` | Inline documentation screenshot |
| `<Video>` | `type`, `id`, `src`, `title`, `caption` | YouTube / Vimeo / raw video embed |
| `<Dropdown>` | `title`\* | Collapsible disclosure section |

### Code

| Component | Props | Description |
|-----------|-------|-------------|
| `<CodeTabs>` | `defaultIndex` | Tabbed code block switcher |
| `<CodeBlock>` | `code`, `language`, `filename` | Highlighted code block with header |

### Navigation

| Component | Props | Description |
|-----------|-------|-------------|
| `<Steps>` | | Numbered step-by-step container |
| `<Step>` | `title`\* | Single step inside `<Steps>` |
| `<Tabs>` | `defaultIndex` | Content tab switcher |
| `<Tab>` | `label`\*, `language` | Single panel inside `<Tabs>` or `<CodeTabs>` |

### Cards

| Component | Props | Description |
|-----------|-------|-------------|
| `<Card>` | `variant` | Bordered content card |
| `<CardHeader>` | | Card header section |
| `<CardBody>` | | Card body section |
| `<CardFooter>` | | Card footer section |

### Data

| Component | Props | Description |
|-----------|-------|-------------|
| `<Table>` | `variant` | Data table container |
| `<TableHead>` | | Table header section |
| `<TableBody>` | | Table body section |
| `<TableRow>` | | Table row |
| `<TableCell>` | `header`, `align`, `colSpan`, `rowSpan` | Table cell |

### File Tree

| Component | Props | Description |
|-----------|-------|-------------|
| `<FolderStructure>` | `title` | Interactive file-tree explorer |
| `<Folder>` | `name`\*, `open`, `comment` | Folder node |
| `<File>` | `name`\*, `comment` | File node |

\* = required

## Installation

The extension is available on the [Visual Studio Code Marketplace](https://marketplace.visualstudio.com/items?itemName=spraxium.spraxium-mdx).

For local development, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Requirements

- VS Code `^1.90.0`
- [MDX extension](https://marketplace.visualstudio.com/items?itemName=unifiedjs.vscode-mdx) (optional, recommended for full MDX language support)

