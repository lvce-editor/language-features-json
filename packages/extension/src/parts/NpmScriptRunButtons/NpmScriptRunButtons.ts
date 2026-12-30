import type {
  EditorGutterDecoration,
  EditorGutterDecorationTextDocument,
} from '@lvce-editor/api'
import type { AstNode } from '../AstNode/AstNode.ts'
import * as Jsonc from '../Jsonc/Jsonc.ts'
import * as TokenType from '../TokenType/TokenType.ts'

export const id = 'json.npmScriptRunButtons'

/**
Command id that runs an npm script in the integrated terminal. The gutter button passes the script name and the
directory that contains the package.json as arguments.
*/
export const commandId = 'json.runNpmScript'

interface NpmScript {
  readonly name: string
  readonly offset: number
}

/**
Returns the directory that contains the document when it is a local package.json, otherwise undefined.
*/
export const getPackageDirectory = (uri: string): string | undefined => {
  let url: URL
  try {
    url = new URL(uri)
  } catch {
    return undefined
  }
  // The editor uses the document's scheme (file:, memfs: in tests). Only absolute paths can be a working directory.
  const path = decodeURIComponent(url.pathname)
  if (!path.startsWith('/') || !path.endsWith('/package.json')) {
    return undefined
  }
  const directory = path.slice(0, -'/package.json'.length)
  // Windows drive paths are encoded as /C:/...
  if (/^\/[A-Za-z]:/.test(directory)) {
    return directory.slice(1)
  }
  return directory === '' ? '/' : directory
}

const readString = (text: string, node: AstNode): string | undefined => {
  try {
    const value: unknown = JSON.parse(
      text.slice(node.offset, node.offset + node.length),
    )
    return typeof value === 'string' ? value : undefined
  } catch {
    return undefined
  }
}

/**
Returns the index of the first node after the subtree that starts at index.
*/
const skipNode = (nodes: readonly AstNode[], index: number): number => {
  const node = nodes[index]
  if (!node) {
    throw new RangeError('JSON node index is out of range')
  }
  let next = index + 1
  for (let childIndex = 0; childIndex < node.childCount; childIndex++) {
    next = skipNode(nodes, next)
  }
  return next
}

/**
Collects the direct entries of the top-level "scripts" object whose values are strings. Nested "scripts" keys are ignored.
*/
const getNpmScripts = (text: string): readonly NpmScript[] => {
  const nodes = Jsonc.parse(text) as readonly AstNode[]
  const root = nodes[0]
  if (!root || root.type !== TokenType.Object) {
    return []
  }
  const scripts: NpmScript[] = []
  let index = 1
  for (
    let propertyIndex = 0;
    propertyIndex < root.childCount;
    propertyIndex++
  ) {
    const property = nodes[index]
    const keyNode = nodes[index + 1]
    const valueIndex = index + 2
    if (
      !property ||
      property.type !== TokenType.Property ||
      !keyNode ||
      !nodes[valueIndex]
    ) {
      throw new RangeError('Unexpected JSON structure')
    }
    if (
      readString(text, keyNode) === 'scripts' &&
      nodes[valueIndex].type === TokenType.Object
    ) {
      scripts.push(...getScriptsObjectEntries(text, nodes, valueIndex))
    }
    index = skipNode(nodes, index)
  }
  return scripts
}

const getScriptsObjectEntries = (
  text: string,
  nodes: readonly AstNode[],
  objectIndex: number,
): readonly NpmScript[] => {
  const scriptsObject = nodes[objectIndex]
  const entries: NpmScript[] = []
  let index = objectIndex + 1
  for (
    let propertyIndex = 0;
    propertyIndex < scriptsObject.childCount;
    propertyIndex++
  ) {
    const property = nodes[index]
    const keyNode = nodes[index + 1]
    const valueNode = nodes[index + 2]
    if (
      !property ||
      property.type !== TokenType.Property ||
      !keyNode ||
      !valueNode
    ) {
      throw new RangeError('Unexpected JSON structure')
    }
    const name = readString(text, keyNode)
    if (
      name !== undefined &&
      name !== '' &&
      !name.startsWith('-') &&
      valueNode.type === TokenType.String
    ) {
      entries.push({ name, offset: keyNode.offset })
    }
    index = skipNode(nodes, index)
  }
  return entries
}

/**
Returns one run button per npm script of a package.json, placed on the line where the script is declared.
*/
export const provideEditorGutterDecorations = ({
  text,
  uri,
}: EditorGutterDecorationTextDocument): readonly EditorGutterDecoration[] => {
  const directory = getPackageDirectory(uri)
  if (directory === undefined) {
    return []
  }
  let scripts: readonly NpmScript[]
  try {
    scripts = getNpmScripts(text)
  } catch {
    // Invalid JSON while typing produces no buttons.
    return []
  }
  const decorations: EditorGutterDecoration[] = []
  let rowIndex = 0
  let position = 0
  for (const script of scripts) {
    // Scripts are in document order, so the line can be found with one forward pass.
    while (position < script.offset) {
      if (text[position] === '\n') {
        rowIndex++
      }
      position++
    }
    decorations.push({
      args: [script.name, directory],
      commandId,
      label: `Run ${script.name}`,
      rowIndex,
      type: 'command',
    })
  }
  return decorations
}
