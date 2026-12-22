/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { Component } from 'vue'

export const CARDINALITIES = ['SINGLE', 'COLLECTION', 'SINGLE_OR_COLLECTION'] as const
export type Cardinality = (typeof CARDINALITIES)[number]

export const BUILTIN_FIELD_TYPES = [
  'String',
  'Integer',
  'Float',
  'Boolean',
  'Enum',
  'Color',
  'Image',
  'File',
  'Json',
  'Any',
] as const
export type BuiltinFieldTypeName = (typeof BUILTIN_FIELD_TYPES)[number]

export type FieldUIComponent = 'input' | 'textarea' | 'slider' | 'dropdown'

export interface FieldType {
  name: string
  cardinality: Cardinality
}

export interface FieldConstraints {
  min?: number
  max?: number
  step?: number
  choices?: string[]
  choiceLabels?: Record<string, string>
}

export interface FieldTemplate {
  name: string
  title: string
  description: string
  required: boolean
  type: FieldType
  default?: unknown
  constraints?: FieldConstraints
  ui?: FieldUIComponent
  stateful: boolean
}

export interface FieldInstance {
  name: string
  value?: unknown
}

export interface FieldTypeDefinition {
  name: string
  color: string
  stateful: boolean
  widget?: Component
}

export type FieldTypeMap = Record<string, FieldTypeDefinition>
