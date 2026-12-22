/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { FieldType, FieldTypeDefinition, FieldTypeMap } from '../types/field'

export const DEFAULT_FIELD_TYPES: FieldTypeMap = {
  String: { name: 'String', color: '#eab308', stateful: true },
  Integer: { name: 'Integer', color: '#ef4444', stateful: true },
  Float: { name: 'Float', color: '#f97316', stateful: true },
  Boolean: { name: 'Boolean', color: '#22c55e', stateful: true },
  Enum: { name: 'Enum', color: '#3b82f6', stateful: true },
  Color: { name: 'Color', color: '#f9a8d4', stateful: true },
  Image: { name: 'Image', color: '#a855f7', stateful: true },
  File: { name: 'File', color: '#0ea5e9', stateful: true },
  Json: { name: 'Json', color: '#14b8a6', stateful: true },
  Any: { name: 'Any', color: '#94a3b8', stateful: false },
}

export function mergeFieldTypes(extra?: FieldTypeMap): FieldTypeMap {
  return { ...DEFAULT_FIELD_TYPES, ...extra }
}

export function fieldColor(typeName: string, fieldTypes: FieldTypeMap): string {
  return fieldTypes[typeName]?.color ?? '#94a3b8'
}

export function isStatefulType(typeName: string, fieldTypes: FieldTypeMap): boolean {
  return fieldTypes[typeName]?.stateful ?? false
}

export function fieldType(name: string, cardinality: FieldType['cardinality'] = 'SINGLE'): FieldType {
  return { name, cardinality }
}
