export interface FrontmatterResult {
  readonly startLine: number;
  readonly endLine: number;
  readonly fields: Readonly<Record<string, unknown>>;
  readonly fieldLines: ReadonlyMap<string, number>;
}
