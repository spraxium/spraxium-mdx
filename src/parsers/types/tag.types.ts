export interface TagMatch {
  readonly componentName: string;
  readonly tagIndex: number;
  readonly attrsRaw: string;
  readonly fullMatch: string;
}

export interface PropMatch {
  readonly propName: string;
  readonly startOffset: number;
  readonly endOffset: number;
}
