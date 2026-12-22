/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

import { defineNodeTemplate } from '../core/templates'
import type { NodeTemplate } from '../types/node'

const MATH_OPERATIONS = ['ADD', 'SUB', 'MUL', 'DIV', 'MOD', 'POW', 'MIN', 'MAX']
const MATH_LABELS: Record<string, string> = {
  ADD: 'Add A+B',
  SUB: 'Subtract A-B',
  MUL: 'Multiply A*B',
  DIV: 'Divide A/B',
  MOD: 'Modulus A%B',
  POW: 'Power A^B',
  MIN: 'Minimum(A,B)',
  MAX: 'Maximum(A,B)',
}

const COMPARE_OPERATIONS = ['EQ', 'NEQ', 'GT', 'GTE', 'LT', 'LTE']
const COMPARE_LABELS: Record<string, string> = {
  EQ: 'Equal',
  NEQ: 'Not equal',
  GT: 'Greater than',
  GTE: 'Greater or equal',
  LT: 'Less than',
  LTE: 'Less or equal',
}

export const utilityTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'notes',
    title: 'Notes',
    description: '便签，用于说明工作流',
    category: 'Utility',
    kind: 'notes',
    tags: ['notes', 'comment'],
  }),
  defineNodeTemplate({
    type: 'preview',
    title: 'Preview',
    description: '预览最近一次输出',
    category: 'Utility',
    kind: 'preview',
    preview: true,
    tags: ['preview'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'connector',
    title: 'Connector',
    description: '中转连接，编译时展开为直接边',
    category: 'Utility',
    kind: 'connector',
    tags: ['connector'],
    inputs: {
      value: { title: 'In', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Out', type: 'Any', cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'any_relay',
    title: 'Any Relay',
    description: '任意类型中转',
    category: 'Utility',
    tags: ['any'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Value', type: 'Any', cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'if_value',
    title: 'If',
    description: '按条件输出其中一个值',
    category: 'Logic',
    tags: ['if', 'branch', 'boolean'],
    inputs: {
      condition: { title: 'Condition', type: 'Boolean', default: false },
      if_true: { title: 'If True', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
      if_false: { title: 'If False', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Value', type: 'Any', cardinality: 'SINGLE_OR_COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'iterate',
    title: 'Iterate',
    description: '按集合逐项输出',
    category: 'Collection',
    tags: ['iterate', 'collection'],
    inputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION', required: true },
    },
    outputs: {
      item: { title: 'Item', type: 'Any', cardinality: 'SINGLE' },
      index: { title: 'Index', type: 'Integer' },
      total: { title: 'Total', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'collect',
    title: 'Collect',
    description: '把多次迭代结果汇总为集合',
    category: 'Collection',
    tags: ['collect', 'collection'],
    inputs: {
      item: { title: 'Item', type: 'Any', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION' },
    },
  }),
]

const primitiveTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'string_input',
    title: 'String Input',
    description: '输出字符串',
    category: 'Primitives',
    tags: ['string', 'input', 'primitive'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '', ui: 'textarea' },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'integer_input',
    title: 'Integer Input',
    description: '输出整数',
    category: 'Primitives',
    tags: ['integer', 'input', 'primitive'],
    inputs: {
      value: { title: 'Value', type: 'Integer', default: 0 },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'number_input',
    title: 'Float Input',
    description: '输出浮点数',
    category: 'Primitives',
    tags: ['float', 'number', 'input', 'primitive'],
    inputs: {
      value: { title: 'Value', type: 'Float', default: 0 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'boolean_input',
    title: 'Boolean Input',
    description: '输出布尔值',
    category: 'Primitives',
    tags: ['boolean', 'input', 'primitive'],
    inputs: {
      value: { title: 'Value', type: 'Boolean', default: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Boolean' },
    },
  }),
  defineNodeTemplate({
    type: 'color_input',
    title: 'Color Input',
    description: '输出颜色',
    category: 'Primitives',
    tags: ['color', 'input', 'primitive'],
    inputs: {
      value: { title: 'Value', type: 'Color', default: '#000000' },
    },
    outputs: {
      value: { title: 'Value', type: 'Color' },
    },
  }),
  defineNodeTemplate({
    type: 'image_input',
    title: 'Image Input',
    description: '输入图片 URL 或本地文件',
    category: 'Primitives',
    tags: ['image', 'input', 'primitive'],
    inputs: {
      image: { title: 'Image', type: 'Image', required: false },
    },
    outputs: {
      image: { title: 'Image', type: 'Image' },
    },
  }),
  defineNodeTemplate({
    type: 'file_input',
    title: 'File Input',
    description: '输入文件 URL 或本地文件',
    category: 'Primitives',
    tags: ['file', 'input', 'primitive'],
    inputs: {
      file: { title: 'File', type: 'File', required: false },
    },
    outputs: {
      file: { title: 'File', type: 'File' },
    },
  }),
  defineNodeTemplate({
    type: 'string_collection',
    title: 'String Collection',
    description: '输出字符串集合',
    category: 'Primitives',
    tags: ['string', 'collection', 'primitive'],
    inputs: {
      values: { title: 'Values', type: 'Json', default: '["a", "b"]', ui: 'textarea', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'String', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'integer_collection',
    title: 'Integer Collection',
    description: '输出整数集合',
    category: 'Primitives',
    tags: ['integer', 'collection', 'primitive'],
    inputs: {
      values: { title: 'Values', type: 'Json', default: '[1, 2, 3]', ui: 'textarea', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Integer', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'number_list',
    title: 'Float Collection',
    description: '输出浮点数集合',
    category: 'Primitives',
    tags: ['float', 'number', 'collection', 'primitive'],
    inputs: {
      values: { title: 'Values', type: 'Json', default: '[1, 2, 3]', ui: 'textarea', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Float', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'boolean_collection',
    title: 'Boolean Collection',
    description: '输出布尔集合',
    category: 'Primitives',
    tags: ['boolean', 'collection', 'primitive'],
    inputs: {
      values: { title: 'Values', type: 'Json', default: '[true, false]', ui: 'textarea', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Boolean', cardinality: 'COLLECTION' },
    },
  }),
]

const mathTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'add',
    title: 'Add',
    description: '两数相加',
    category: 'Math',
    tags: ['number', 'add', 'math'],
    inputs: {
      a: { title: 'A', type: 'Float', default: 0 },
      b: { title: 'B', type: 'Float', default: 0 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'subtract',
    title: 'Subtract',
    description: '两数相减',
    category: 'Math',
    tags: ['number', 'subtract', 'math'],
    inputs: {
      a: { title: 'A', type: 'Float', default: 0 },
      b: { title: 'B', type: 'Float', default: 0 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'multiply',
    title: 'Multiply',
    description: '两数相乘',
    category: 'Math',
    tags: ['number', 'multiply', 'math'],
    inputs: {
      a: { title: 'A', type: 'Float', default: 0 },
      b: { title: 'B', type: 'Float', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'divide',
    title: 'Divide',
    description: '两数相除',
    category: 'Math',
    tags: ['number', 'divide', 'math'],
    inputs: {
      a: { title: 'A', type: 'Float', default: 0 },
      b: { title: 'B', type: 'Float', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'integer_math',
    title: 'Integer Math',
    description: '整数运算',
    category: 'Math',
    tags: ['integer', 'math'],
    inputs: {
      operation: {
        title: 'Operation',
        type: 'Enum',
        default: 'ADD',
        ui: 'dropdown',
        constraints: { choices: MATH_OPERATIONS, choiceLabels: MATH_LABELS },
      },
      a: { title: 'A', type: 'Integer', default: 1 },
      b: { title: 'B', type: 'Integer', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'float_math',
    title: 'Float Math',
    description: '浮点运算',
    category: 'Math',
    tags: ['float', 'math'],
    inputs: {
      operation: {
        title: 'Operation',
        type: 'Enum',
        default: 'ADD',
        ui: 'dropdown',
        constraints: {
          choices: [...MATH_OPERATIONS, 'SQRT', 'ABS'],
          choiceLabels: { ...MATH_LABELS, SQRT: 'Square Root of A', ABS: 'Absolute Value of A' },
        },
      },
      a: { title: 'A', type: 'Float', default: 1 },
      b: { title: 'B', type: 'Float', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'round_number',
    title: 'Round',
    description: '按位数四舍五入',
    category: 'Math',
    tags: ['round', 'math'],
    inputs: {
      value: { title: 'Value', type: 'Float', default: 0 },
      digits: { title: 'Digits', type: 'Integer', default: 0, constraints: { min: 0, max: 12 } },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'clamp',
    title: 'Clamp',
    description: '把数值限制在区间内',
    category: 'Math',
    tags: ['clamp', 'math'],
    inputs: {
      value: { title: 'Value', type: 'Float', default: 0 },
      min: { title: 'Min', type: 'Float', default: 0 },
      max: { title: 'Max', type: 'Float', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
  defineNodeTemplate({
    type: 'random_integer',
    title: 'Random Integer',
    description: '按种子生成随机整数',
    category: 'Math',
    tags: ['random', 'integer', 'seed'],
    inputs: {
      seed: { title: 'Seed', type: 'Integer', default: 0 },
      min: { title: 'Min', type: 'Integer', default: 0 },
      max: { title: 'Max', type: 'Integer', default: 100 },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'random_float',
    title: 'Random Float',
    description: '按种子生成随机浮点数',
    category: 'Math',
    tags: ['random', 'float', 'seed'],
    inputs: {
      seed: { title: 'Seed', type: 'Integer', default: 0 },
      min: { title: 'Min', type: 'Float', default: 0 },
      max: { title: 'Max', type: 'Float', default: 1 },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
]

const textTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'concat',
    title: 'Concat',
    description: '拼接两个字符串',
    category: 'Text',
    tags: ['string', 'concat'],
    inputs: {
      a: { title: 'A', type: 'String', default: '' },
      b: { title: 'B', type: 'String', default: '' },
      separator: { title: 'Separator', type: 'String', default: '', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'string_replace',
    title: 'String Replace',
    description: '替换字符串中的片段',
    category: 'Text',
    tags: ['string', 'replace'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '' },
      search: { title: 'Search', type: 'String', default: '' },
      replace: { title: 'Replace', type: 'String', default: '', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'string_split',
    title: 'String Split',
    description: '按分隔符拆成字符串集合',
    category: 'Text',
    tags: ['string', 'split', 'collection'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '' },
      separator: { title: 'Separator', type: 'String', default: ',', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'String', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'string_length',
    title: 'String Length',
    description: '输出字符串长度',
    category: 'Text',
    tags: ['string', 'length'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '' },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'string_case',
    title: 'String Case',
    description: '转换字符串大小写',
    category: 'Text',
    tags: ['string', 'case'],
    inputs: {
      value: { title: 'Value', type: 'String', default: '' },
      mode: {
        title: 'Mode',
        type: 'Enum',
        default: 'upper',
        ui: 'dropdown',
        constraints: {
          choices: ['upper', 'lower', 'trim'],
          choiceLabels: { upper: 'Upper case', lower: 'Lower case', trim: 'Trim' },
        },
      },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
  defineNodeTemplate({
    type: 'to_string',
    title: 'To String',
    description: '把任意值转成字符串',
    category: 'Text',
    tags: ['convert', 'string'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false, cardinality: 'SINGLE_OR_COLLECTION' },
    },
    outputs: {
      value: { title: 'Value', type: 'String' },
    },
  }),
]

const logicTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'boolean_not',
    title: 'Boolean Not',
    description: '布尔取反',
    category: 'Logic',
    tags: ['boolean', 'not'],
    inputs: {
      value: { title: 'Value', type: 'Boolean', default: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Boolean' },
    },
  }),
  defineNodeTemplate({
    type: 'boolean_and',
    title: 'Boolean And',
    description: '两个布尔值同时为真',
    category: 'Logic',
    tags: ['boolean', 'and'],
    inputs: {
      a: { title: 'A', type: 'Boolean', default: false },
      b: { title: 'B', type: 'Boolean', default: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Boolean' },
    },
  }),
  defineNodeTemplate({
    type: 'boolean_or',
    title: 'Boolean Or',
    description: '两个布尔值至少一个为真',
    category: 'Logic',
    tags: ['boolean', 'or'],
    inputs: {
      a: { title: 'A', type: 'Boolean', default: false },
      b: { title: 'B', type: 'Boolean', default: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Boolean' },
    },
  }),
  defineNodeTemplate({
    type: 'compare',
    title: 'Compare',
    description: '比较两个值',
    category: 'Logic',
    tags: ['compare', 'boolean'],
    inputs: {
      operation: {
        title: 'Operation',
        type: 'Enum',
        default: 'EQ',
        ui: 'dropdown',
        constraints: { choices: COMPARE_OPERATIONS, choiceLabels: COMPARE_LABELS },
      },
      a: { title: 'A', type: 'Any', required: false },
      b: { title: 'B', type: 'Any', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Boolean' },
    },
  }),
  defineNodeTemplate({
    type: 'to_integer',
    title: 'To Integer',
    description: '把数值转成整数',
    category: 'Logic',
    tags: ['convert', 'integer'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'to_float',
    title: 'To Float',
    description: '把数值转成浮点数',
    category: 'Logic',
    tags: ['convert', 'float'],
    inputs: {
      value: { title: 'Value', type: 'Any', required: false },
    },
    outputs: {
      value: { title: 'Value', type: 'Float' },
    },
  }),
]

const collectionTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'integer_range',
    title: 'Integer Range',
    description: '生成从 Start 到 Stop 的整数，不含 Stop',
    category: 'Collection',
    tags: ['range', 'integer', 'collection'],
    inputs: {
      start: { title: 'Start', type: 'Integer', default: 0 },
      stop: { title: 'Stop', type: 'Integer', default: 5 },
      step: { title: 'Step', type: 'Integer', default: 1 },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Integer', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'integer_range_size',
    title: 'Integer Range Size',
    description: '按数量生成整数序列',
    category: 'Collection',
    tags: ['range', 'integer', 'collection'],
    inputs: {
      start: { title: 'Start', type: 'Integer', default: 0 },
      size: { title: 'Size', type: 'Integer', default: 5, constraints: { min: 0, max: 10000 } },
      step: { title: 'Step', type: 'Integer', default: 1 },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Integer', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'random_range',
    title: 'Random Range',
    description: '按种子生成随机整数集合',
    category: 'Collection',
    tags: ['random', 'range', 'collection'],
    inputs: {
      seed: { title: 'Seed', type: 'Integer', default: 0 },
      size: { title: 'Size', type: 'Integer', default: 4, constraints: { min: 0, max: 10000 } },
      min: { title: 'Min', type: 'Integer', default: 0 },
      max: { title: 'Max', type: 'Integer', default: 100 },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Integer', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'concatenate_collections',
    title: 'Concatenate Collections',
    description: '把两个集合首尾相接',
    category: 'Collection',
    tags: ['collection', 'concat'],
    inputs: {
      first: { title: 'First', type: 'Any', cardinality: 'COLLECTION', required: false },
      second: { title: 'Second', type: 'Any', cardinality: 'COLLECTION', required: false },
    },
    outputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION' },
    },
  }),
  defineNodeTemplate({
    type: 'collection_count',
    title: 'Collection Count',
    description: '输出集合长度',
    category: 'Collection',
    tags: ['collection', 'count'],
    inputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION', required: true },
    },
    outputs: {
      value: { title: 'Value', type: 'Integer' },
    },
  }),
  defineNodeTemplate({
    type: 'collection_item',
    title: 'Collection Item',
    description: '按序号取出集合中的一项',
    category: 'Collection',
    tags: ['collection', 'index'],
    inputs: {
      collection: { title: 'Collection', type: 'Any', cardinality: 'COLLECTION', required: true },
      index: { title: 'Index', type: 'Integer', default: 0 },
    },
    outputs: {
      item: { title: 'Item', type: 'Any' },
    },
  }),
]

const imageTemplates: NodeTemplate[] = [
  defineNodeTemplate({
    type: 'image_preview',
    title: 'Image Preview',
    description: '预览图片',
    category: 'Image',
    preview: true,
    tags: ['image', 'preview'],
    inputs: {
      image: { title: 'Image', type: 'Image', required: true },
    },
    outputs: {
      image: { title: 'Image', type: 'Image' },
    },
  }),
  defineNodeTemplate({
    type: 'image_size',
    title: 'Image Size',
    description: '读取图片宽高',
    category: 'Image',
    tags: ['image', 'size'],
    inputs: {
      image: { title: 'Image', type: 'Image', required: true },
    },
    outputs: {
      width: { title: 'Width', type: 'Integer' },
      height: { title: 'Height', type: 'Integer' },
    },
  }),
]

export const demoTemplates: NodeTemplate[] = [
  ...primitiveTemplates,
  ...mathTemplates,
  ...textTemplates,
  ...logicTemplates,
  ...collectionTemplates,
  ...imageTemplates,
  ...utilityTemplates,
]
