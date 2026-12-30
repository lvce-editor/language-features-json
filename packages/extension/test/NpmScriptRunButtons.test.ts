import { expect, test } from '@jest/globals'
import type { EditorGutterDecoration } from '@lvce-editor/api'
import * as NpmScriptRunButtons from '../src/parts/NpmScriptRunButtons/NpmScriptRunButtons.ts'

const uri = 'file:///workspace/packages/app/package.json'

const scriptNames = (
  decorations: readonly EditorGutterDecoration[],
): readonly (string | undefined)[] =>
  decorations.map((decoration) =>
    decoration.type === 'command'
      ? (decoration.args?.[0] as string | undefined)
      : undefined,
  )

const decorate = (
  text: string,
  documentUri = uri,
): readonly EditorGutterDecoration[] =>
  NpmScriptRunButtons.provideEditorGutterDecorations({
    languageId: 'json',
    text,
    uri: documentUri,
  })

test('places one run button on the line of each top-level script', () => {
  const text = [
    '{',
    '  "name": "app",',
    '  "scripts": {',
    '    "build": "tsc",',
    '    "build:static": "node build.js"',
    '  }',
    '}',
  ].join('\n')
  expect(decorate(text)).toEqual([
    {
      args: ['build', '/workspace/packages/app'],
      commandId: 'json.runNpmScript',
      label: 'Run build',
      rowIndex: 3,
      type: 'command',
    },
    {
      args: ['build:static', '/workspace/packages/app'],
      commandId: 'json.runNpmScript',
      label: 'Run build:static',
      rowIndex: 4,
      type: 'command',
    },
  ])
})

test('ignores nested scripts keys and non-string script values', () => {
  const text =
    '{"config":{"scripts":{"nested":"x"}},"scripts":{"test":"jest","bad":{"a":1},"lint":null}}'
  expect(scriptNames(decorate(text))).toEqual(['test'])
})

test('returns no buttons for other files, missing scripts, and invalid JSON', () => {
  expect(
    decorate('{"scripts":{"build":"tsc"}}', 'file:///workspace/tsconfig.json'),
  ).toEqual([])
  expect(
    decorate('{"scripts":{"build":"tsc"}}', 'untitled:package.json'),
  ).toEqual([])
  expect(decorate('{"name":"app"}')).toEqual([])
  expect(decorate('')).toEqual([])
  expect(decorate('{"scripts":{"build":"tsc"')).toEqual([
    {
      args: ['build', '/workspace/packages/app'],
      commandId: 'json.runNpmScript',
      label: 'Run build',
      rowIndex: 0,
      type: 'command',
    },
  ])
  expect(decorate('{"scripts": [')).toEqual([])
})

test('skips script names that npm would read as options', () => {
  expect(scriptNames(decorate('{"scripts":{"--help":"x","ok":"y"}}'))).toEqual([
    'ok',
  ])
})

test('keeps script names with special characters as data and decodes escapes', () => {
  const text = '{"scripts":{"a \\"quoted\\" && rm -rf /":"x"}}'
  expect(decorate(text)).toEqual([
    {
      args: ['a "quoted" && rm -rf /', '/workspace/packages/app'],
      commandId: 'json.runNpmScript',
      label: 'Run a "quoted" && rm -rf /',
      rowIndex: 0,
      type: 'command',
    },
  ])
})

test('counts CRLF line endings and multiple scripts on one line', () => {
  const text = '{\r\n"scripts": {"a": "x", "b": "y"},\r\n"other": 1}'
  expect(
    decorate(text).map((decoration) => ({
      name: scriptNames([decoration])[0],
      rowIndex: decoration.rowIndex,
    })),
  ).toEqual([
    { name: 'a', rowIndex: 1 },
    { name: 'b', rowIndex: 1 },
  ])
})

test('derives the package directory for nested packages and Windows drive paths', () => {
  expect(NpmScriptRunButtons.getPackageDirectory('file:///package.json')).toBe(
    '/',
  )
  expect(
    NpmScriptRunButtons.getPackageDirectory('file:///C:/work/app/package.json'),
  ).toBe('C:/work/app')
  expect(
    NpmScriptRunButtons.getPackageDirectory(
      'file:///home/me/my%20app/package.json',
    ),
  ).toBe('/home/me/my app')
})
