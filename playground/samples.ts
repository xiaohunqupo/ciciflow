import { buildNode, demoTemplates, type Workflow } from 'ciciflow'

function template(type: string) {
  const item = demoTemplates.find((entry) => entry.type === type)
  if (!item) {
    throw new Error(`missing template ${type}`)
  }
  return item
}

export function createHelloAddWorkflow(): Workflow {
  const a = buildNode(template('number_input'), { x: 40, y: 80 }, 'sample_a')
  a.data.inputs.value.value = 2
  const b = buildNode(template('number_input'), { x: 40, y: 320 }, 'sample_b')
  b.data.inputs.value.value = 3
  const add = buildNode(template('add'), { x: 460, y: 180 }, 'sample_add')
  const preview = buildNode(template('preview'), { x: 880, y: 180 }, 'sample_preview')
  return {
    schemaVersion: 1,
    name: 'Hello Add',
    description: 'Add two numbers and preview the result',
    nodes: [a, b, add, preview],
    edges: [
      {
        id: 'sample_e1',
        source: a.id,
        target: add.id,
        sourceHandle: 'value',
        targetHandle: 'a',
        type: 'default',
        data: { color: '#3b82f6' },
      },
      {
        id: 'sample_e2',
        source: b.id,
        target: add.id,
        sourceHandle: 'value',
        targetHandle: 'b',
        type: 'default',
        data: { color: '#3b82f6' },
      },
      {
        id: 'sample_e3',
        source: add.id,
        target: preview.id,
        sourceHandle: 'value',
        targetHandle: 'value',
        type: 'default',
        data: { color: '#3b82f6' },
      },
    ],
    viewport: { x: 0, y: 0, zoom: 1 },
    exposedFields: [
      { nodeId: a.id, fieldName: 'value' },
      { nodeId: b.id, fieldName: 'value' },
    ],
  }
}

export function createNotesWorkflow(): Workflow {
  const notes = buildNode(template('notes'), { x: 80, y: 80 }, 'sample_notes')
  notes.data.notes = '这是一个便签工作流。双击左侧文件可进入编辑。'
  return {
    schemaVersion: 1,
    name: 'Notes',
    description: 'A notes-only sample',
    nodes: [notes],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
    exposedFields: [],
  }
}

const SAMPLE_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

const SAMPLE_PDF =
  'data:application/pdf;base64,JVBERi0xLjEKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgMjAwIDIwMF0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+ZW5kb2JqCjQgMCBvYmo8PC9MZW5ndGggNDQ+PnN0cmVhbQpCVCAvRjEgMTggVGYgMjAgMTAwIFRkIChIZWxsbyBQREYpIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iajw8L1R5cGUvRm9udC9TdWJ0eXBlL1R5cGUxL0Jhc2VGb250L0hlbHZldGljYT4+ZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKdHJhaWxlcjw8L1NpemUgNi9Sb290IDEgMCBSPj4Kc3RhcnR4cmVmCjAKJSVFT0YK'

export function createFilePreviewWorkflow(): Workflow {
  const image = buildNode(template('file_input'), { x: 40, y: 40 }, 'sample_image')
  image.data.inputs.file.value = { url: SAMPLE_PNG, name: 'pixel.png', mime: 'image/png' }
  const pdf = buildNode(template('file_input'), { x: 40, y: 420 }, 'sample_pdf')
  pdf.data.inputs.file.value = { url: SAMPLE_PDF, name: 'hello.pdf', mime: 'application/pdf' }
  const imagePreview = buildNode(template('preview'), { x: 500, y: 40 }, 'sample_image_preview')
  const pdfPreview = buildNode(template('preview'), { x: 500, y: 420 }, 'sample_pdf_preview')
  return {
    schemaVersion: 1,
    name: 'File Preview',
    description: 'Preview an image and a PDF after running',
    nodes: [image, pdf, imagePreview, pdfPreview],
    edges: [
      {
        id: 'sample_file_e1',
        source: image.id,
        target: imagePreview.id,
        sourceHandle: 'file',
        targetHandle: 'value',
        type: 'default',
        data: { color: '#0ea5e9' },
      },
      {
        id: 'sample_file_e2',
        source: pdf.id,
        target: pdfPreview.id,
        sourceHandle: 'file',
        targetHandle: 'value',
        type: 'default',
        data: { color: '#0ea5e9' },
      },
    ],
    viewport: { x: 0, y: 0, zoom: 1 },
    exposedFields: [],
  }
}

export function sampleWorkflows(): Workflow[] {
  return [createHelloAddWorkflow(), createNotesWorkflow(), createFilePreviewWorkflow()]
}
