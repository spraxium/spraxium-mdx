import type { ComponentDefinition, PropDefinition } from './types';
import { DEFINITIONS } from './constants';

export class ComponentRegistry {
  private readonly byName: ReadonlyMap<string, ComponentDefinition>;
  private readonly namePattern: RegExp;
  private readonly nameList: ReadonlyArray<string>;
  private readonly childrenOf: ReadonlyMap<string, ReadonlyArray<ComponentDefinition>>;

  constructor(definitions: ReadonlyArray<ComponentDefinition> = DEFINITIONS) {
    this.byName = new Map(definitions.map((d) => [d.name, d]));
    this.nameList = definitions.map((d) => d.name);
    this.namePattern = new RegExp(`\\b(${this.nameList.join('|')})\\b`);

    const childMap = new Map<string, Array<ComponentDefinition>>();
    for (const def of definitions) {
      if (def.parent) {
        const list = childMap.get(def.parent) ?? [];
        list.push(def);
        childMap.set(def.parent, list);
      }
    }
    this.childrenOf = childMap;
  }

  get names(): ReadonlyArray<string> {
    return this.nameList;
  }

  get all(): ReadonlyArray<ComponentDefinition> {
    return [...this.byName.values()];
  }

  get namesPattern(): RegExp {
    return this.namePattern;
  }

  get(name: string): ComponentDefinition | undefined {
    return this.byName.get(name);
  }

  has(name: string): boolean {
    return this.byName.has(name);
  }

  getAllowedProps(name: string): ReadonlySet<string> {
    const component = this.byName.get(name);
    if (!component) return new Set();
    return new Set(component.props.map((p) => p.name));
  }

  getRequiredProps(name: string): ReadonlyArray<PropDefinition> {
    return this.byName.get(name)?.props.filter((p) => p.required) ?? [];
  }

  getChildren(name: string): ReadonlyArray<ComponentDefinition> {
    return this.childrenOf.get(name) ?? [];
  }

  isCompound(name: string): boolean {
    const def = this.byName.get(name);
    return !!def && ((def.children?.length ?? 0) > 0 || !!def.parent);
  }
}

