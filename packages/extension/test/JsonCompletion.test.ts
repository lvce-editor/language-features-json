import { expect, jest, test, beforeEach } from '@jest/globals'

jest.unstable_mockModule('@lvce-editor/api', () => ({
  getColorThemeNames: jest.fn(),
}))

jest.unstable_mockModule('../src/parts/GetSchema/GetSchema.ts', () => ({
  getSchema: jest.fn(),
}))

const { getColorThemeNames } = await import('@lvce-editor/api')
const { getSchema } = await import('../src/parts/GetSchema/GetSchema.ts')
const JsonCompletion =
  await import('../src/parts/JsonCompletion/JsonCompletion.ts')

beforeEach(() => {
  jest.mocked(getColorThemeNames).mockReset()
  jest.mocked(getSchema).mockReset()
})

test('suggests current color theme ids for workbench.colorTheme values', async () => {
  jest.mocked(getSchema).mockResolvedValue({
    properties: {
      'workbench.colorTheme': {
        type: 'string',
      },
    },
  })
  jest.mocked(getColorThemeNames).mockResolvedValue(['theme-id'])
  const text = '{"workbench.colorTheme": ""}'

  const result = await JsonCompletion.jsonCompletion(
    { uri: 'file:///settings.json', text },
    text.indexOf('""') + 1,
  )

  expect(result).toEqual([
    {
      kind: 2,
      label: 'theme-id',
      snippet: 'theme-id',
    },
  ])
  expect(getColorThemeNames).toHaveBeenCalledTimes(1)
})

test('resolves theme ids inside an existing JSON string without quotes or commas', async () => {
  const text = '{"workbench.colorTheme": ""}'
  const offset = text.indexOf('""') + 1

  const result = JsonCompletion.resolve({ text }, offset, 'theme-id', {
    kind: 2,
    label: 'theme-id',
    snippet: 'theme-id',
  })

  expect(result.snippet).toBe('theme-id')
  expect(result.selectionRange).toBeUndefined()
})

test('resolves only the remaining theme id text after a typed prefix', async () => {
  const text = '{"workbench.colorTheme": "test."}'
  const offset = text.indexOf('test.') + 'test.'.length

  const result = JsonCompletion.resolve({ text }, offset, 'test.theme-id', {
    kind: 2,
    label: 'test.theme-id',
    snippet: 'test.theme-id',
  })

  expect(result.snippet).toBe('theme-id')
  expect(result.snippet).not.toContain(',')
})

test.each([
  ['an opening property quote', '{"scroll', 8, 'scrollSpeed": '],
  ['a paired property quote', '{"scroll"}', 8, 'scrollSpeed: '],
])('resolves property names with %s', (_description, text, offset, snippet) => {
  const result = JsonCompletion.resolve({ text }, offset, 'scrollSpeed', {
    kind: 1,
    label: 'scrollSpeed',
    snippet: '"scrollSpeed": ',
  })

  expect(result.snippet).toBe(snippet)
})

test('keeps property quotes when cursor follows a completed string', () => {
  const text = '{"$schema":"schema.json","nested":{"entries":[{}]}}'
  const offset = text.lastIndexOf('{') + 1

  const result = JsonCompletion.resolve({ text }, offset, 'arrayOnly', {
    kind: 1,
    label: 'arrayOnly',
    snippet: '"arrayOnly": true',
  })

  expect(result.snippet).toBe('"arrayOnly": true')
})

test('keeps unrelated setting enum suggestions independent of color themes', async () => {
  jest.mocked(getSchema).mockResolvedValue({
    properties: {
      'simpleBrowser.openExternalLinks': {
        enum: ['newTab', 'externalBrowser'],
        type: 'string',
      },
    },
  })
  const text = '{"simpleBrowser.openExternalLinks": ""}'

  const result = await JsonCompletion.jsonCompletion(
    { uri: 'file:///settings.json', text },
    text.indexOf('""') + 1,
  )

  expect(result.map((item) => item.label)).toEqual([
    'newTab',
    'externalBrowser',
  ])
  expect(getColorThemeNames).not.toHaveBeenCalled()
})

test('suggests string enum and boolean values from oneOf schemas', async () => {
  jest.mocked(getSchema).mockResolvedValue({
    properties: {
      'editor.lineNumbers': {
        oneOf: [{ enum: ['on', 'off'], type: 'string' }, { type: 'boolean' }],
      },
    },
  })
  const text = '{"editor.lineNumbers": }'

  const result = await JsonCompletion.jsonCompletion(
    { uri: 'file:///settings.json', text },
    text.indexOf('}') - 1,
  )

  expect(result.map((item) => item.snippet)).toEqual([
    '"on"',
    '"off"',
    'true',
    'false',
  ])
})

test('queries contributed theme ids again for each completion request', async () => {
  jest.mocked(getSchema).mockResolvedValue({
    properties: {
      'workbench.colorTheme': {
        type: 'string',
      },
    },
  })
  jest
    .mocked(getColorThemeNames)
    .mockResolvedValueOnce(['theme.before-refresh'])
    .mockResolvedValueOnce(['theme.after-refresh'])
  const text = '{"workbench.colorTheme": "theme."}'
  const textDocument = { uri: 'file:///settings.json', text }
  const offset = text.indexOf('theme.') + 'theme.'.length

  const beforeRefresh = await JsonCompletion.jsonCompletion(
    textDocument,
    offset,
  )
  const afterRefresh = await JsonCompletion.jsonCompletion(textDocument, offset)

  expect(beforeRefresh.map((item) => item.label)).toEqual([
    'theme.before-refresh',
  ])
  expect(afterRefresh.map((item) => item.label)).toEqual([
    'theme.after-refresh',
  ])
  expect(getColorThemeNames).toHaveBeenCalledTimes(2)
})

test.each([
  ['a following property', '{\n\n"editor.lineHeight": 20}', 2, true],
  [
    'a following property after a comment',
    '{\n/* note */\n"editor.lineHeight": 20}',
    2,
    true,
  ],
  ['the closing brace', '{\n}', 2, false],
  ['an existing comma', '{\n, "editor.lineHeight": 20}', 2, false],
])(
  'adds a comma to a property key with a default value before %s',
  (_description, text, offset, expectComma) => {
    const result = JsonCompletion.resolve({ text }, offset, 'editor.cache', {
      kind: 1,
      label: 'editor.cache',
      snippet: '"editor.cache": true',
    })
    expect(result.snippet).toBe(
      expectComma ? '"editor.cache": true,' : '"editor.cache": true',
    )
  },
)

test('does not add a comma to a property key without a value', () => {
  const text = '{\n\n"editor.lineHeight": 20}'
  const result = JsonCompletion.resolve({ text }, 2, 'editor.cache', {
    kind: 1,
    label: 'editor.cache',
    snippet: '"editor.cache": ',
  })
  expect(result.snippet).toBe('"editor.cache": ')
})

test('does not put a comma inside an existing closing quote', () => {
  const text = '{"scroll"\n"editor.lineHeight": 20}'
  const result = JsonCompletion.resolve(
    { text },
    '{"scroll'.length,
    'scrollSpeed',
    {
      kind: 1,
      label: 'scrollSpeed',
      snippet: '"scrollSpeed": 5',
    },
  )
  expect(result.snippet).toBe('scrollSpeed: 5')
})

test('adds a comma after an open property quote before a following property', () => {
  const text = '{"scroll\n"editor.lineHeight": 20}'
  const result = JsonCompletion.resolve(
    { text },
    '{"scroll'.length,
    'scrollSpeed',
    {
      kind: 1,
      label: 'scrollSpeed',
      snippet: '"scrollSpeed": 5',
    },
  )
  expect(result.snippet).toBe('scrollSpeed": 5,')
})
