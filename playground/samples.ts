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

export function sampleWorkflows(): Workflow[] {
  return [createHelloAddWorkflow(), createNotesWorkflow()]
}
