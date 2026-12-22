/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import type { Component } from 'vue'
import type { FieldTypeMap } from '../types/field'

export function resolveFieldWidget(
  typeName: string,
  fieldWidgets: Record<string, Component>,
  fieldTypes: FieldTypeMap,
): Component | undefined {
  return fieldWidgets[typeName] ?? fieldTypes[typeName]?.widget
}
