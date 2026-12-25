/**
 * Copyright (c) 2026 ciciflow contributors
 * SPDX-License-Identifier: MulanPSL-2.0
 */

type CiciLocale = 'zh' | 'en'

export interface NodeLocaleText {
  title: string
  description: string
  category: string
  inputs?: Record<string, string>
  outputs?: Record<string, string>
  choiceLabels?: Record<string, Record<string, string>>
}

const categories = {
  zh: {
    Primitives: '基础',
    Math: '数学',
    Text: '文本',
    Logic: '逻辑',
    Collection: '集合',
    Image: '图像',
    Utility: '工具',
    General: '通用',
  },
  en: {
    Primitives: 'Primitives',
    Math: 'Math',
    Text: 'Text',
    Logic: 'Logic',
    Collection: 'Collection',
    Image: 'Image',
    Utility: 'Utility',
    General: 'General',
  },
} as const

const mathChoices = {
  zh: {
    ADD: '加 A+B',
    SUB: '减 A-B',
    MUL: '乘 A*B',
    DIV: '除 A/B',
    MOD: '取余 A%B',
    POW: '幂 A^B',
    MIN: '较小值',
    MAX: '较大值',
    SQRT: 'A 的平方根',
    ABS: 'A 的绝对值',
  },
  en: {
    ADD: 'Add A+B',
    SUB: 'Subtract A-B',
    MUL: 'Multiply A*B',
    DIV: 'Divide A/B',
    MOD: 'Modulus A%B',
    POW: 'Power A^B',
    MIN: 'Minimum(A,B)',
    MAX: 'Maximum(A,B)',
    SQRT: 'Square Root of A',
    ABS: 'Absolute Value of A',
  },
}

const compareChoices = {
  zh: {
    EQ: '等于',
    NEQ: '不等于',
    GT: '大于',
    GTE: '大于等于',
    LT: '小于',
    LTE: '小于等于',
  },
  en: {
    EQ: 'Equal',
    NEQ: 'Not equal',
    GT: 'Greater than',
    GTE: 'Greater or equal',
    LT: 'Less than',
    LTE: 'Less or equal',
  },
}

const caseChoices = {
  zh: { upper: '大写', lower: '小写', trim: '去除空白' },
  en: { upper: 'Upper case', lower: 'Lower case', trim: 'Trim' },
}

function text(
  locale: CiciLocale,
  category: keyof typeof categories.en,
  title: string,
  description: string,
  fields?: Pick<NodeLocaleText, 'inputs' | 'outputs' | 'choiceLabels'>,
): NodeLocaleText {
  return {
    title,
    description,
    category: categories[locale][category],
    ...fields,
  }
}

const valueField = { zh: { value: '值' }, en: { value: 'Value' } }
const abFields = { zh: { a: 'A', b: 'B' }, en: { a: 'A', b: 'B' } }

export const builtinNodeLocale: Record<string, Record<CiciLocale, NodeLocaleText>> = {
  notes: {
    zh: text('zh', 'Utility', '便签', '便签，用于说明工作流'),
    en: text('en', 'Utility', 'Notes', 'A note for describing the workflow'),
  },
  preview: {
    zh: text('zh', 'Utility', '预览', '预览最近一次输出', { inputs: { value: '值' } }),
    en: text('en', 'Utility', 'Preview', 'Preview the latest output', { inputs: { value: 'Value' } }),
  },
  connector: {
    zh: text('zh', 'Utility', '连接点', '中转连接，编译时展开为直接边', {
      inputs: { value: '输入' },
      outputs: { value: '输出' },
    }),
    en: text('en', 'Utility', 'Connector', 'Relay a connection and expand it to a direct edge when compiling', {
      inputs: { value: 'In' },
      outputs: { value: 'Out' },
    }),
  },
  any_relay: {
    zh: text('zh', 'Utility', '任意中转', '任意类型中转', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Utility', 'Any Relay', 'Relay a value of any type', { inputs: valueField.en, outputs: valueField.en }),
  },
  if_value: {
    zh: text('zh', 'Logic', '条件', '按条件输出其中一个值', {
      inputs: { condition: '条件', if_true: '为真', if_false: '为假' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Logic', 'If', 'Output one of two values based on a condition', {
      inputs: { condition: 'Condition', if_true: 'If True', if_false: 'If False' },
      outputs: valueField.en,
    }),
  },
  iterate: {
    zh: text('zh', 'Collection', '迭代', '按集合逐项输出', {
      inputs: { collection: '集合' },
      outputs: { item: '项', index: '序号', total: '总数' },
    }),
    en: text('en', 'Collection', 'Iterate', 'Emit each item in a collection', {
      inputs: { collection: 'Collection' },
      outputs: { item: 'Item', index: 'Index', total: 'Total' },
    }),
  },
  collect: {
    zh: text('zh', 'Collection', '汇总', '把多次迭代结果汇总为集合', {
      inputs: { item: '项' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Collection', 'Collect', 'Gather iteration results into a collection', {
      inputs: { item: 'Item' },
      outputs: { collection: 'Collection' },
    }),
  },
  string_input: {
    zh: text('zh', 'Primitives', '字符串输入', '输出字符串', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Primitives', 'String Input', 'Output a string', { inputs: valueField.en, outputs: valueField.en }),
  },
  integer_input: {
    zh: text('zh', 'Primitives', '整数输入', '输出整数', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Primitives', 'Integer Input', 'Output an integer', { inputs: valueField.en, outputs: valueField.en }),
  },
  number_input: {
    zh: text('zh', 'Primitives', '浮点输入', '输出浮点数', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Primitives', 'Float Input', 'Output a float', { inputs: valueField.en, outputs: valueField.en }),
  },
  boolean_input: {
    zh: text('zh', 'Primitives', '布尔输入', '输出布尔值', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Primitives', 'Boolean Input', 'Output a boolean', { inputs: valueField.en, outputs: valueField.en }),
  },
  color_input: {
    zh: text('zh', 'Primitives', '颜色输入', '输出颜色', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Primitives', 'Color Input', 'Output a color', { inputs: valueField.en, outputs: valueField.en }),
  },
  image_input: {
    zh: text('zh', 'Primitives', '图片输入', '输入图片 URL 或本地文件', {
      inputs: { image: '图片' },
      outputs: { image: '图片' },
    }),
    en: text('en', 'Primitives', 'Image Input', 'Input an image URL or local file', {
      inputs: { image: 'Image' },
      outputs: { image: 'Image' },
    }),
  },
  file_input: {
    zh: text('zh', 'Primitives', '文件输入', '输入文件 URL 或本地文件', {
      inputs: { file: '文件' },
      outputs: { file: '文件' },
    }),
    en: text('en', 'Primitives', 'File Input', 'Input a file URL or local file', {
      inputs: { file: 'File' },
      outputs: { file: 'File' },
    }),
  },
  string_collection: {
    zh: text('zh', 'Primitives', '字符串集合', '输出字符串集合', {
      inputs: { values: '值' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Primitives', 'String Collection', 'Output a string collection', {
      inputs: { values: 'Values' },
      outputs: { collection: 'Collection' },
    }),
  },
  integer_collection: {
    zh: text('zh', 'Primitives', '整数集合', '输出整数集合', {
      inputs: { values: '值' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Primitives', 'Integer Collection', 'Output an integer collection', {
      inputs: { values: 'Values' },
      outputs: { collection: 'Collection' },
    }),
  },
  number_list: {
    zh: text('zh', 'Primitives', '浮点集合', '输出浮点数集合', {
      inputs: { values: '值' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Primitives', 'Float Collection', 'Output a float collection', {
      inputs: { values: 'Values' },
      outputs: { collection: 'Collection' },
    }),
  },
  boolean_collection: {
    zh: text('zh', 'Primitives', '布尔集合', '输出布尔集合', {
      inputs: { values: '值' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Primitives', 'Boolean Collection', 'Output a boolean collection', {
      inputs: { values: 'Values' },
      outputs: { collection: 'Collection' },
    }),
  },
  add: {
    zh: text('zh', 'Math', '加法', '两数相加', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Math', 'Add', 'Add two numbers', { inputs: abFields.en, outputs: valueField.en }),
  },
  subtract: {
    zh: text('zh', 'Math', '减法', '两数相减', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Math', 'Subtract', 'Subtract two numbers', { inputs: abFields.en, outputs: valueField.en }),
  },
  multiply: {
    zh: text('zh', 'Math', '乘法', '两数相乘', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Math', 'Multiply', 'Multiply two numbers', { inputs: abFields.en, outputs: valueField.en }),
  },
  divide: {
    zh: text('zh', 'Math', '除法', '两数相除', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Math', 'Divide', 'Divide two numbers', { inputs: abFields.en, outputs: valueField.en }),
  },
  integer_math: {
    zh: text('zh', 'Math', '整数运算', '整数运算', {
      inputs: { operation: '运算', ...abFields.zh },
      outputs: valueField.zh,
      choiceLabels: { operation: mathChoices.zh },
    }),
    en: text('en', 'Math', 'Integer Math', 'Integer arithmetic', {
      inputs: { operation: 'Operation', ...abFields.en },
      outputs: valueField.en,
      choiceLabels: { operation: mathChoices.en },
    }),
  },
  float_math: {
    zh: text('zh', 'Math', '浮点运算', '浮点运算', {
      inputs: { operation: '运算', ...abFields.zh },
      outputs: valueField.zh,
      choiceLabels: { operation: mathChoices.zh },
    }),
    en: text('en', 'Math', 'Float Math', 'Floating-point arithmetic', {
      inputs: { operation: 'Operation', ...abFields.en },
      outputs: valueField.en,
      choiceLabels: { operation: mathChoices.en },
    }),
  },
  round_number: {
    zh: text('zh', 'Math', '四舍五入', '按位数四舍五入', {
      inputs: { value: '值', digits: '位数' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Math', 'Round', 'Round to a number of digits', {
      inputs: { value: 'Value', digits: 'Digits' },
      outputs: valueField.en,
    }),
  },
  clamp: {
    zh: text('zh', 'Math', '限制范围', '把数值限制在区间内', {
      inputs: { value: '值', min: '最小', max: '最大' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Math', 'Clamp', 'Clamp a number to a range', {
      inputs: { value: 'Value', min: 'Min', max: 'Max' },
      outputs: valueField.en,
    }),
  },
  random_integer: {
    zh: text('zh', 'Math', '随机整数', '按种子生成随机整数', {
      inputs: { seed: '种子', min: '最小', max: '最大' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Math', 'Random Integer', 'Generate a random integer from a seed', {
      inputs: { seed: 'Seed', min: 'Min', max: 'Max' },
      outputs: valueField.en,
    }),
  },
  random_float: {
    zh: text('zh', 'Math', '随机浮点', '按种子生成随机浮点数', {
      inputs: { seed: '种子', min: '最小', max: '最大' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Math', 'Random Float', 'Generate a random float from a seed', {
      inputs: { seed: 'Seed', min: 'Min', max: 'Max' },
      outputs: valueField.en,
    }),
  },
  concat: {
    zh: text('zh', 'Text', '拼接', '拼接两个字符串', {
      inputs: { a: 'A', b: 'B', separator: '分隔符' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Text', 'Concat', 'Join two strings', {
      inputs: { a: 'A', b: 'B', separator: 'Separator' },
      outputs: valueField.en,
    }),
  },
  string_replace: {
    zh: text('zh', 'Text', '字符串替换', '替换字符串中的片段', {
      inputs: { value: '值', search: '查找', replace: '替换' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Text', 'String Replace', 'Replace part of a string', {
      inputs: { value: 'Value', search: 'Search', replace: 'Replace' },
      outputs: valueField.en,
    }),
  },
  string_split: {
    zh: text('zh', 'Text', '字符串拆分', '按分隔符拆成字符串集合', {
      inputs: { value: '值', separator: '分隔符' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Text', 'String Split', 'Split a string into a collection', {
      inputs: { value: 'Value', separator: 'Separator' },
      outputs: { collection: 'Collection' },
    }),
  },
  string_length: {
    zh: text('zh', 'Text', '字符串长度', '输出字符串长度', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Text', 'String Length', 'Output the length of a string', {
      inputs: valueField.en,
      outputs: valueField.en,
    }),
  },
  string_case: {
    zh: text('zh', 'Text', '字符串大小写', '转换字符串大小写', {
      inputs: { value: '值', mode: '模式' },
      outputs: valueField.zh,
      choiceLabels: { mode: caseChoices.zh },
    }),
    en: text('en', 'Text', 'String Case', 'Change string case', {
      inputs: { value: 'Value', mode: 'Mode' },
      outputs: valueField.en,
      choiceLabels: { mode: caseChoices.en },
    }),
  },
  to_string: {
    zh: text('zh', 'Text', '转为字符串', '把任意值转成字符串', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Text', 'To String', 'Convert any value to a string', {
      inputs: valueField.en,
      outputs: valueField.en,
    }),
  },
  boolean_not: {
    zh: text('zh', 'Logic', '布尔非', '布尔取反', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Logic', 'Boolean Not', 'Negate a boolean', { inputs: valueField.en, outputs: valueField.en }),
  },
  boolean_and: {
    zh: text('zh', 'Logic', '布尔与', '两个布尔值同时为真', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Logic', 'Boolean And', 'True when both booleans are true', {
      inputs: abFields.en,
      outputs: valueField.en,
    }),
  },
  boolean_or: {
    zh: text('zh', 'Logic', '布尔或', '两个布尔值至少一个为真', { inputs: abFields.zh, outputs: valueField.zh }),
    en: text('en', 'Logic', 'Boolean Or', 'True when either boolean is true', {
      inputs: abFields.en,
      outputs: valueField.en,
    }),
  },
  compare: {
    zh: text('zh', 'Logic', '比较', '比较两个值', {
      inputs: { operation: '运算', ...abFields.zh },
      outputs: valueField.zh,
      choiceLabels: { operation: compareChoices.zh },
    }),
    en: text('en', 'Logic', 'Compare', 'Compare two values', {
      inputs: { operation: 'Operation', ...abFields.en },
      outputs: valueField.en,
      choiceLabels: { operation: compareChoices.en },
    }),
  },
  to_integer: {
    zh: text('zh', 'Logic', '转为整数', '把数值转成整数', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Logic', 'To Integer', 'Convert a value to an integer', {
      inputs: valueField.en,
      outputs: valueField.en,
    }),
  },
  to_float: {
    zh: text('zh', 'Logic', '转为浮点', '把数值转成浮点数', { inputs: valueField.zh, outputs: valueField.zh }),
    en: text('en', 'Logic', 'To Float', 'Convert a value to a float', {
      inputs: valueField.en,
      outputs: valueField.en,
    }),
  },
  integer_range: {
    zh: text('zh', 'Collection', '整数区间', '生成从起始到结束的整数，不含结束值', {
      inputs: { start: '起始', stop: '结束', step: '步长' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Collection', 'Integer Range', 'Generate integers from Start to Stop, excluding Stop', {
      inputs: { start: 'Start', stop: 'Stop', step: 'Step' },
      outputs: { collection: 'Collection' },
    }),
  },
  integer_range_size: {
    zh: text('zh', 'Collection', '整数序列', '按数量生成整数序列', {
      inputs: { start: '起始', size: '数量', step: '步长' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Collection', 'Integer Range Size', 'Generate an integer sequence of a given size', {
      inputs: { start: 'Start', size: 'Size', step: 'Step' },
      outputs: { collection: 'Collection' },
    }),
  },
  random_range: {
    zh: text('zh', 'Collection', '随机区间', '按种子生成随机整数集合', {
      inputs: { seed: '种子', size: '数量', min: '最小', max: '最大' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Collection', 'Random Range', 'Generate a random integer collection from a seed', {
      inputs: { seed: 'Seed', size: 'Size', min: 'Min', max: 'Max' },
      outputs: { collection: 'Collection' },
    }),
  },
  concatenate_collections: {
    zh: text('zh', 'Collection', '拼接集合', '把两个集合首尾相接', {
      inputs: { first: '第一个', second: '第二个' },
      outputs: { collection: '集合' },
    }),
    en: text('en', 'Collection', 'Concatenate Collections', 'Join two collections end to end', {
      inputs: { first: 'First', second: 'Second' },
      outputs: { collection: 'Collection' },
    }),
  },
  collection_count: {
    zh: text('zh', 'Collection', '集合长度', '输出集合长度', {
      inputs: { collection: '集合' },
      outputs: valueField.zh,
    }),
    en: text('en', 'Collection', 'Collection Count', 'Output the length of a collection', {
      inputs: { collection: 'Collection' },
      outputs: valueField.en,
    }),
  },
  collection_item: {
    zh: text('zh', 'Collection', '集合项', '按序号取出集合中的一项', {
      inputs: { collection: '集合', index: '序号' },
      outputs: { item: '项' },
    }),
    en: text('en', 'Collection', 'Collection Item', 'Pick one item from a collection by index', {
      inputs: { collection: 'Collection', index: 'Index' },
      outputs: { item: 'Item' },
    }),
  },
  image_preview: {
    zh: text('zh', 'Image', '图片预览', '预览图片', {
      inputs: { image: '图片' },
      outputs: { image: '图片' },
    }),
    en: text('en', 'Image', 'Image Preview', 'Preview an image', {
      inputs: { image: 'Image' },
      outputs: { image: 'Image' },
    }),
  },
  image_size: {
    zh: text('zh', 'Image', '图片尺寸', '读取图片宽高', {
      inputs: { image: '图片' },
      outputs: { width: '宽度', height: '高度' },
    }),
    en: text('en', 'Image', 'Image Size', 'Read image width and height', {
      inputs: { image: 'Image' },
      outputs: { width: 'Width', height: 'Height' },
    }),
  },
}
