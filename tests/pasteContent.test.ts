import { describe, expect, it } from 'vitest'
import { classifyPasteText, createClipboardToken, findPasteTemplate, isImageFile, isInternalClipboardText } from '../src/core/pasteContent'
import { demoTemplates } from '../src/templates/builtins'

describe('paste content', () => {
  it('recognizes the internal clipboard token', () => {
    const token = createClipboardToken('abc')
    expect(isInternalClipboardText(token, token)).toBe(true)
    expect(isInternalClipboardText('hello', token)).toBe(false)
  })

  it('classifies integers, floats and text', () => {
    expect(classifyPasteText('21234')).toEqual({ kind: 'integer', value: 21234 })
    expect(classifyPasteText(' 1.5 ')).toEqual({ kind: 'float', value: 1.5 })
    expect(classifyPasteText('hello')).toEqual({ kind: 'string', value: 'hello' })
    expect(classifyPasteText('   ')).toBeNull()
  })

  it('picks image, file and primitive templates', () => {
    expect(isImageFile({ type: 'image/png', name: 'a.png' })).toBe(true)
    expect(findPasteTemplate(demoTemplates, 'image')?.template.type).toBe('image_input')
    expect(findPasteTemplate(demoTemplates, 'file')?.fieldName).toBe('file')
    expect(findPasteTemplate(demoTemplates, 'integer')?.template.type).toBe('integer_input')
    expect(findPasteTemplate(demoTemplates, 'float')?.template.type).toBe('number_input')
    expect(findPasteTemplate(demoTemplates, 'string')?.template.type).toBe('string_input')
  })
})
