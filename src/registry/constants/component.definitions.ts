import type { ComponentDefinition } from "../types";

export const DEFINITIONS: ReadonlyArray<ComponentDefinition> = [
  {
    name: "Callout",
    description:
      "Renders an informational callout box with an icon and optional title. Supports `info`, `success`, and `warning` tones.",
    selfClosing: false,
    snippet:
      '<Callout tone="${1|info,success,warning|}" title="${2:Optional title}">\n  ${3:Your content here}\n</Callout>',
    props: [
      {
        name: "tone",
        type: "'info' | 'success' | 'warning'",
        description: "Visual style and icon of the callout.",
        values: ["info", "success", "warning"],
        default: "info",
      },
      {
        name: "title",
        type: "string",
        description: "Optional bold title displayed above the body content.",
      },
    ],
  },
  {
    name: "Banner",
    description:
      "Full-width hero banner image with rounded border. Ideal for changelogs and guide headers. Supports `maxWidth` and `maxHeight` constraints.",
    selfClosing: true,
    snippet:
      '<Banner src="${1:/images/banner.png}" alt="${2:Descriptive alt text}" caption="${3:Optional caption}" />',
    props: [
      {
        name: "src",
        type: "string",
        description: "Path or URL to the banner image.",
        required: true,
      },
      {
        name: "alt",
        type: "string",
        description: "Accessible alt text for screen readers.",
        default: "",
      },
      {
        name: "caption",
        type: "string",
        description: "Optional caption displayed centered below the image.",
      },
      {
        name: "maxWidth",
        type: "string | number",
        description:
          'Maximum width of the banner. Numbers are treated as pixels (e.g. `720` => `720px`). Strings accept any CSS value (e.g. `"80%"`). The figure is automatically centred when set.',
      },
      {
        name: "maxHeight",
        type: "string | number",
        description:
          "Maximum height of the image. Numbers are treated as pixels. The image uses `object-fit: cover` when constrained.",
      },
    ],
  },
  {
    name: "Image",
    description:
      "Inline documentation screenshot with rounded corners and optional caption. Falls back to `alt` if `caption` is not provided.",
    selfClosing: true,
    snippet:
      '<Image src="${1:/images/screenshot.png}" alt="${2:Alt text}" caption="${3:Optional caption}" />',
    props: [
      {
        name: "src",
        type: "string",
        description: "Path or URL to the image.",
        required: true,
      },
      {
        name: "alt",
        type: "string",
        description: "Accessible alt text. Used as caption fallback.",
        default: "",
      },
      {
        name: "caption",
        type: "string",
        description: "Caption below the image. Overrides `alt` for display.",
      },
    ],
  },
  {
    name: "Video",
    description:
      "Embeds a YouTube, Vimeo, or raw `<video>` player with a responsive 16:9 aspect ratio container.",
    selfClosing: true,
    snippet:
      '<Video type="${1|youtube,vimeo,video|}" id="${2:video-id}" title="${3:Video title}" caption="${4:Optional caption}" />',
    props: [
      {
        name: "type",
        type: "'youtube' | 'vimeo' | 'video'",
        description: "The video embed type.",
        values: ["youtube", "vimeo", "video"],
        default: "youtube",
      },
      {
        name: "id",
        type: "string",
        description: "YouTube or Vimeo video ID. Required when `type` is `youtube` or `vimeo`.",
      },
      {
        name: "src",
        type: "string",
        description: "Direct video file URL. Required when `type` is `video`.",
      },
      {
        name: "title",
        type: "string",
        description: "Accessible title for the iframe.",
        default: "Embedded video",
      },
      {
        name: "caption",
        type: "string",
        description: "Optional caption displayed below the video.",
      },
    ],
  },

  {
    name: "Steps",
    description:
      "Sequential step-by-step container. Wrap `<Step>` children to render a numbered guide flow.",
    selfClosing: false,
    children: ["Step"],
    snippet:
      '<Steps>\n  <Step title="${1:First step}">\n    ${2:Content}\n  </Step>\n  <Step title="${3:Second step}">\n    ${4:Content}\n  </Step>\n</Steps>',
    props: [],
  },
  {
    name: "Step",
    description:
      "A single step inside `<Steps>`. Displays a numbered badge, bold title, and body content.",
    selfClosing: false,
    parent: "Steps",
    snippet: '<Step title="${1:Step title}">\n  ${2:Content}\n</Step>',
    props: [
      {
        name: "title",
        type: "string",
        description: "Bold heading displayed next to the step number.",
        required: true,
      },
    ],
  },

  {
    name: "Tabs",
    description:
      "Tabbed content switcher. Wrap `<Tab>` children; each becomes a selectable tab panel.",
    selfClosing: false,
    children: ["Tab"],
    snippet:
      '<Tabs>\n  <Tab label="${1:Tab 1}">\n    ${2:Content}\n  </Tab>\n  <Tab label="${3:Tab 2}">\n    ${4:Content}\n  </Tab>\n</Tabs>',
    props: [
      {
        name: "defaultIndex",
        type: "number",
        description: "Zero-based index of the tab selected on first render.",
        default: "0",
      },
    ],
  },
  {
    name: "Tab",
    description:
      "A single panel inside `<Tabs>` or `<CodeTabs>`. The `label` prop becomes the clickable tab header text.",
    selfClosing: false,
    parent: "Tabs",
    snippet: '<Tab label="${1:Label}">\n  ${2:Content}\n</Tab>',
    props: [
      {
        name: "label",
        type: "string",
        description: "Text shown on the tab button.",
        required: true,
      },
      {
        name: "language",
        type: "string",
        description:
          'Language hint for syntax highlighting when used inside `<CodeTabs>` (e.g. `"ts"`, `"js"`, `"bash"`).',
      },
    ],
  },

  {
    name: "Card",
    description:
      "Bordered content card with rounded corners. Compose with `<CardHeader>`, `<CardBody>`, and `<CardFooter>` children.",
    selfClosing: false,
    children: ["CardHeader", "CardBody", "CardFooter"],
    snippet:
      "<Card>\n  <CardHeader>${1:Title}</CardHeader>\n  <CardBody>\n    ${2:Content}\n  </CardBody>\n</Card>",
    props: [
      {
        name: "variant",
        type: "'default' | 'outlined' | 'elevated'",
        description: "Visual style of the card container.",
        values: ["default", "outlined", "elevated"],
        default: "default",
      },
    ],
  },
  {
    name: "CardHeader",
    description: "Top section of a `<Card>`. Typically contains a title or heading.",
    selfClosing: false,
    parent: "Card",
    snippet: "<CardHeader>${1:Title}</CardHeader>",
    props: [],
  },
  {
    name: "CardBody",
    description: "Main content area of a `<Card>`.",
    selfClosing: false,
    parent: "Card",
    snippet: "<CardBody>\n  ${1:Content}\n</CardBody>",
    props: [],
  },
  {
    name: "CardFooter",
    description: "Bottom section of a `<Card>`. Ideal for links, meta info, or action buttons.",
    selfClosing: false,
    parent: "Card",
    snippet: "<CardFooter>${1:Footer content}</CardFooter>",
    props: [],
  },

  {
    name: "Table",
    description:
      "Structured data table container. Compose with `<TableHead>`, `<TableBody>`, `<TableRow>`, and `<TableCell>`.",
    selfClosing: false,
    children: ["TableHead", "TableBody", "TableRow"],
    snippet:
      '<Table variant="${1|default,striped,compact|}">\n  <TableHead>\n    <TableRow>\n      <TableCell header>${2:Column 1}</TableCell>\n      <TableCell header>${3:Column 2}</TableCell>\n    </TableRow>\n  </TableHead>\n  <TableBody>\n    <TableRow>\n      <TableCell>${4:Value 1}</TableCell>\n      <TableCell>${5:Value 2}</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>',
    props: [
      {
        name: "variant",
        type: "'default' | 'striped' | 'compact'",
        description: "Visual style of the table layout.",
        values: ["default", "striped", "compact"],
        default: "default",
      },
    ],
  },
  {
    name: "TableHead",
    description: "Header section of a `<Table>`. Usually contains one or more `<TableRow>`.",
    selfClosing: false,
    parent: "Table",
    snippet:
      "<TableHead>\n  <TableRow>\n    <TableCell header>${1:Column}</TableCell>\n  </TableRow>\n</TableHead>",
    props: [],
  },
  {
    name: "TableBody",
    description: "Body section of a `<Table>`. Contains data rows.",
    selfClosing: false,
    parent: "Table",
    snippet:
      "<TableBody>\n  <TableRow>\n    <TableCell>${1:Value}</TableCell>\n  </TableRow>\n</TableBody>",
    props: [],
  },
  {
    name: "TableRow",
    description: "A row inside `<TableHead>` or `<TableBody>`. Wrap one or more `<TableCell>`.",
    selfClosing: false,
    parent: "Table",
    children: ["TableCell"],
    snippet: "<TableRow>\n  <TableCell>${1:Value}</TableCell>\n</TableRow>",
    props: [],
  },
  {
    name: "TableCell",
    description: "A single cell inside `<TableRow>`. Use `header` for column headings.",
    selfClosing: false,
    parent: "TableRow",
    snippet: "<TableCell>${1:Value}</TableCell>",
    props: [
      {
        name: "header",
        type: "boolean",
        description: "Render this cell as a header cell.",
      },
      {
        name: "align",
        type: "'left' | 'center' | 'right'",
        description: "Horizontal alignment for cell content.",
        values: ["left", "center", "right"],
        default: "left",
      },
      {
        name: "colSpan",
        type: "number",
        description: "Number of columns this cell spans.",
      },
      {
        name: "rowSpan",
        type: "number",
        description: "Number of rows this cell spans.",
      },
    ],
  },

  {
    name: "FolderStructure",
    description:
      "Interactive file-tree explorer. Supports two authoring modes:\n\n**String mode**: pass the tree as an indented template-literal child. Folders end with `/`. Append ` open` to expand by default, or ` # comment` to annotate.\n\n**JSX mode**: nest `<Folder>` and `<File>` tags directly for type-safe, composable trees.",
    selfClosing: false,
    children: ["Folder", "File"],
    snippet:
      '<FolderStructure title="${1:project structure}">\n  <Folder name="${2:src}" open>\n    <File name="${3:index.ts}" comment="${4:Entry point}" />\n  </Folder>\n  <File name="${5:package.json}" />\n</FolderStructure>',
    props: [
      {
        name: "title",
        type: "string",
        description: "Label shown in the component header bar.",
        default: "project structure",
      },
    ],
  },
  {
    name: "Folder",
    description:
      "A folder node inside `<FolderStructure>`. Can contain nested `<Folder>` and `<File>` children. Append `open` prop to expand by default.",
    selfClosing: false,
    parent: "FolderStructure",
    children: ["Folder", "File"],
    snippet: '<Folder name="${1:src}" open>\n  $2\n</Folder>',
    props: [
      {
        name: "name",
        type: "string",
        description: "The folder name displayed in the tree.",
        required: true,
      },
      {
        name: "open",
        type: "boolean",
        description: "Expand this folder by default on first render.",
      },
      {
        name: "comment",
        type: "string",
        description: "Optional annotation shown in muted text after the name.",
      },
    ],
  },
  {
    name: "File",
    description:
      "A file node inside `<FolderStructure>` or `<Folder>`. Renders with a language-appropriate icon derived from the file extension.",
    selfClosing: true,
    parent: "FolderStructure",
    snippet: '<File name="${1:index.ts}" />',
    props: [
      {
        name: "name",
        type: "string",
        description: "The file name (including extension) displayed in the tree.",
        required: true,
      },
      {
        name: "comment",
        type: "string",
        description: "Optional annotation shown in muted text after the name.",
      },
    ],
  },

  {
    name: "CodeTabs",
    description:
      "Interactive tabbed code block switcher. Wrap `<Tab>` children; each tab contains a fenced code block. Clicking a tab instantly swaps the visible code without a page reload.",
    selfClosing: false,
    children: ["Tab"],
    snippet:
      '<CodeTabs>\n  <Tab label="${1:TypeScript}" language="${2:ts}">\n\n```${2:ts}\n${3:// your code here}\n```\n\n  </Tab>\n  <Tab label="${4:JavaScript}" language="${5:js}">\n\n```${5:js}\n${6:// your code here}\n```\n\n  </Tab>\n</CodeTabs>',
    props: [
      {
        name: "defaultIndex",
        type: "number",
        description: "Zero-based index of the tab active on first render.",
        default: "0",
      },
    ],
  },

  {
    name: "Dropdown",
    description:
      "Collapsible section using the native `<details>` element. Users click the header to expand or collapse the content. Zero JavaScript required beyond the HTML primitive.",
    selfClosing: false,
    snippet: '<Dropdown title="${1:Section title}">\n  ${2:Your content here}\n</Dropdown>',
    props: [
      {
        name: "title",
        type: "string",
        description: "The visible label shown on the collapsed header.",
        required: true,
      },
    ],
  },

  {
    name: "CodeBlock",
    description:
      "Standalone highlighted code block with a filename header and copy button. Fenced code blocks in MDX are automatically rendered as `<CodeBlock>` via the `pre` override. Use `<CodeBlock>` directly only when you need to set explicit `code`, `language`, or `filename` props.",
    selfClosing: false,
    snippet:
      '<CodeBlock language="${1:typescript}" filename="${2:main.ts}">\n\n```${1:typescript}\n${3:// your code here}\n```\n\n</CodeBlock>',
    props: [
      {
        name: "code",
        type: "string",
        description: "Raw code string to display. Takes priority over `children`.",
      },
      {
        name: "language",
        type: "string",
        description: 'Language for syntax highlighting (e.g. `"typescript"`, `"bash"`, `"json"`).',
        default: "typescript",
      },
      {
        name: "filename",
        type: "string",
        description: "Filename shown in the header bar. Auto-detected from `language` if omitted.",
      },
    ],
  },
];
