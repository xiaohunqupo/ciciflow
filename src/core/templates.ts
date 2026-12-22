/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldConstraints, FieldTemplate, FieldUIComponent } from '../types/field'
import type { CiciNode, NodeKind, NodeTemplate } from '../types/node'
import type { TemplateResolver, TypeCompatibility } from '../types/extensions'
import { fieldType, isStatefulType, mergeFieldTypes } from './fieldTypes'
import type { FieldTypeMap } from '../types/field'

export interface FieldSpec {
  title?: string
  description?: string
  required?: boolean
  type?: string
  cardinality?: FieldTemplate['type']['cardinality']
  default?: unknown
  constraints?: FieldConstraints
  ui?: FieldUIComponent
  stateful?: boolean
}

export interface NodeTemplateSpec {
  type: string
  title: string
  description?: string
  category?: string
  tags?: string[]
  version?: string
  kind?: NodeKind
  preview?: boolean
  inputs?: Record<string, FieldSpec>
  outputs?: Record<string, FieldSpec>
}

function buildField(
  name: string,
  spec: FieldSpec,
  fieldTypes: FieldTypeMap,
  fallbackRequired: boolean,
): FieldTemplate {
  const typeName = spec.type ?? 'Any'
  return {
    name,
    title: spec.title ?? name,
    description: spec.description ?? '',
    required: spec.required ?? fallbackRequired,
    type: fieldType(typeName, spec.cardinality ?? 'SINGLE'),
    default: spec.default,
    constraints: spec.constraints,
    ui: spec.ui,
    stateful: spec.stateful ?? isStatefulType(typeName, fieldTypes),
  }
}

export function defineNodeTemplate(spec: NodeTemplateSpec, fieldTypes?: FieldTypeMap): NodeTemplate {
  const types = mergeFieldTypes(fieldTypes)
  const inputs: Record<string, FieldTemplate> = {}
  const outputs: Record<string, FieldTemplate> = {}
  for (const [name, field] of Object.entries(spec.inputs ?? {})) {
    inputs[name] = buildField(name, field, types, true)
  }
  for (const [name, field] of Object.entries(spec.outputs ?? {})) {
    outputs[name] = buildField(name, { required: false, ...field }, types, false)
  }
  return {
    type: spec.type,
    title: spec.title,
    description: spec.description ?? '',
    category: spec.category ?? 'General',
    tags: spec.tags ?? [],
    version: spec.version ?? '1.0.0',
    kind: spec.kind ?? 'cici',
    preview: spec.preview ?? spec.kind === 'preview',
    inputs,
    outputs,
  }
}

export class TemplateRegistry {
  readonly templates = new Map<string, NodeTemplate>()
  resolveTemplate?: TemplateResolver
  typeCompatibility?: TypeCompatibility

  constructor(templates: NodeTemplate[] = []) {
    for (const template of templates) {
      this.register(template)
    }
  }

  register(template: NodeTemplate): void {
    this.templates.set(template.type, template)
  }

  get(type: string): NodeTemplate | undefined {
    return this.templates.get(type)
  }

  resolve(node: CiciNode): NodeTemplate | undefined {
    const base = this.get(node.data.type)
    if (!base) {
      return undefined
    }
    return this.resolveTemplate ? this.resolveTemplate(node, base) : base
  }

  list(): NodeTemplate[] {
    return [...this.templates.values()]
  }
}
