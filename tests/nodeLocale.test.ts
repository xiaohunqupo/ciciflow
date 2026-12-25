import { describe, expect, it } from 'vitest'
import { buildNode } from '../src/core/buildNode'
import { displayNodeTitle, localizeTemplate, templateSearchText } from '../src/core/nodeLocale'
import { TemplateRegistry } from '../src/core/templates'
import { demoTemplates } from '../src/templates/builtins'
import { builtinNodeLocale } from '../src/templates/builtinLocale'

const registry = new TemplateRegistry(demoTemplates)

describe('node locale', () => {
  it('covers every builtin template', () => {
    for (const template of demoTemplates) {
      expect(builtinNodeLocale[template.type]?.zh.title).toBeTruthy()
      expect(builtinNodeLocale[template.type]?.en.title).toBeTruthy()
    }
  })

  it('localizes picker labels for Chinese and English', () => {
    const template = registry.get('boolean_collection')!
    const zh = localizeTemplate(template, 'zh')
    const en = localizeTemplate(template, 'en')
    expect(zh.title).toBe('布尔集合')
    expect(zh.category).toBe('基础')
    expect(zh.description).toBe('输出布尔集合')
    expect(zh.inputs.values.title).toBe('值')
    expect(en.title).toBe('Boolean Collection')
    expect(en.category).toBe('Primitives')
    expect(en.description).toBe('Output a boolean collection')
    expect(localizeTemplate(template, 'zh')).toBe(zh)
  })

  it('searches both languages', () => {
    const zh = localizeTemplate(registry.get('boolean_collection')!, 'zh')
    expect(templateSearchText(zh)).toContain('boolean collection')
    expect(templateSearchText(zh)).toContain('布尔集合')
  })

  it('keeps a user-renamed title and localizes default titles', () => {
    const template = registry.get('boolean_collection')!
    const node = buildNode(template, { x: 0, y: 0 }, 'n1')
    expect(displayNodeTitle(node, template, 'zh')).toBe('布尔集合')
    expect(displayNodeTitle(node, template, 'en')).toBe('Boolean Collection')
    node.data.title = '我的开关'
    expect(displayNodeTitle(node, template, 'en')).toBe('我的开关')
  })
})
