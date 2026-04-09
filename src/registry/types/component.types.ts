export interface PropDefinition {
  readonly name: string;
  readonly type: string;
  readonly description: string;
  readonly required?: boolean;
  readonly values?: ReadonlyArray<string>;
  readonly default?: string;
}

export interface ComponentDefinition {
  readonly name: string;
  readonly description: string;
  readonly props: ReadonlyArray<PropDefinition>;
  readonly snippet: string;
  readonly selfClosing?: boolean;
  readonly children?: ReadonlyArray<string>;
  readonly parent?: string;
}
