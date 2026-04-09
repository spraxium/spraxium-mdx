<div align="center">
  <img src=".github/assets/logo.png" alt="Spraxium MDX" width="200" />

  ## Spraxium MDX

  VS Code extension with syntax highlighting, autocomplete, hover docs, and diagnostics for Spraxium MDX components.
</div>

Provides syntax highlighting, autocomplete, hover documentation, diagnostics, and snippets for **21 custom MDX components** used throughout the Spraxium documentation.

## Features

### Syntax Highlighting

Injects a TextMate grammar into MDX files that highlights:

- **Component names** (`Callout`, `Banner`, `Image`, `Video`, `CodeTabs`, `CodeBlock`, `Steps`, `Step`, `Tabs`, `Tab`, `Card`, `CardHeader`, `CardBody`, `CardFooter`, `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `FolderStructure`, `Folder`, `File`) with a distinct color using the `support.class.component.spraxium` scope
- **Prop names** via `entity.other.attribute-name.spraxium`
- **Enum prop values** (`info`, `success`, `warning`, `youtube`, `vimeo`, `video`, `default`, `outlined`, `elevated`, `striped`, `compact`, `left`, `center`, `right`) via `support.constant.property-value.spraxium`
- **String prop values** via `string.quoted.double.spraxium`
- **Frontmatter keys** (`title`, `summary`, `version`, `date`, `banner`, `tags`, `published`, `description`, `order`) via `support.type.property-name.frontmatter.spraxium`

### Autocomplete

Triggered by `<`, space, or `"` in any `.mdx` or `.md` file:

1. **Component names**: type `<` to see all 21 components with full snippet insertion
2. **Prop names**: inside a component tag, get suggestions for all props not yet used (required props sorted first)
3. **Enum values**: inside `tone="`, `type="`, `variant="`, or `align="`, get the valid string union choices

### Hover Documentation

Hover over any component name inside a JSX tag to see:

- Component description
- Full props list (name, type, default, description)
- Children info for compound components
- Usage code snippet

### Diagnostics

Real-time linting for MDX files:

- **Missing frontmatter**: error if `---` block is absent
- **Unclosed frontmatter**: error if closing `---` is missing
- **Required fields**: checks guide (`title`, `description`, `order`) and changelog (`title`, `summary`, `version`, `date`, `published`) fields
- **Duplicate titles**: warns when two MDX files share the same title
- **Duplicate order**: warns when guides in the same section share an `order` value
- **Unknown props**: error for props not defined on a component

### Code Snippets

| Prefix | Description |
|--------|-------------|
| `callout` / `sx-callout` | Callout with tone choice |
| `callout-info` | Callout, info tone |
| `callout-success` | Callout, success tone |
| `callout-warning` | Callout, warning tone |
| `banner` / `sx-banner` | Banner image |
| `image` / `sx-image` | Image screenshot |
| `video` / `sx-video` | Video YouTube embed |
| `video-vimeo` | Video Vimeo embed |
| `video-raw` | Video raw HTML5 video |
| `steps` / `sx-steps` | Step-by-step guide |
| `step` / `sx-step` | Single step |
| `tabs` / `sx-tabs` | Tabbed content switcher |
| `tab` / `sx-tab` | Single tab panel |
| `card` / `sx-card` | Content card |
| `card-minimal` / `sx-card-min` | Card without footer |
| `table` / `sx-table` | Data table |
| `table-row` / `sx-table-row` | Table row |
| `table-head` / `sx-table-head` | Table header row |
| `folder-structure` / `sx-folder-structure` | File tree (JSX mode) |
| `folder-structure-str` | File tree (string mode) |
| `sx-folder` / `folder` | Folder node |
| `sx-file` / `file` | File node |
| `code-tabs` / `sx-code-tabs` | Tabbed code blocks |
| `codeblock` / `sx-codeblock` | Fenced code block |
| `codeblock-explicit` | CodeBlock with explicit props |
| `frontmatter-changelog` | Changelog frontmatter |
| `frontmatter-guide` | Guide frontmatter |

## Components

### Media

| Component | Props | Description |
|-----------|-------|-------------|
| `<Callout>` | `tone`, `title` | Informational callout box |
| `<Banner>` | `src`\*, `alt`, `caption`, `maxWidth`, `maxHeight` | Full-width hero image |
| `<Image>` | `src`\*, `alt`, `caption` | Documentation screenshot |
| `<Video>` | `type`, `id`, `src`, `title`, `caption` | YouTube/Vimeo/video embed |

### Code

| Component | Props | Description |
|-----------|-------|-------------|
| `<CodeTabs>` | `defaultIndex` | Tabbed code block switcher |
| `<CodeBlock>` | `code`, `language`, `filename` | Highlighted code with header |

### Layout

| Component | Props | Description |
|-----------|-------|-------------|
| `<Steps>` | | Numbered step container |
| `<Step>` | `title`\* | Single step |
| `<Tabs>` | `defaultIndex` | Content tab switcher |
| `<Tab>` | `label`\*, `language` | Single tab panel |
| `<Card>` | `variant` | Content card |
| `<CardHeader>` | | Card header |
| `<CardBody>` | | Card body |
| `<CardFooter>` | | Card footer |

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

## Installation (local development)

```bash
cd vscode-extension
npm install
npm run compile
```

Press `F5` to launch an Extension Development Host, or package with `vsce package` and install the `.vsix`.

## Requirements

- VS Code `^1.90.0`
- The [MDX extension](https://marketplace.visualstudio.com/items?itemName=unifiedjs.vscode-mdx) (optional but recommended for full MDX language support)
