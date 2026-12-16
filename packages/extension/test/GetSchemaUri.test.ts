import { beforeEach, expect, jest, test } from '@jest/globals'

jest.unstable_mockModule('@lvce-editor/api', () => ({
  getConfigurationDefinitions: jest.fn(),
  getJsonValidations: jest.fn(),
  readFile: jest.fn(),
}))

const { getJsonValidations } = await import('@lvce-editor/api')
const GetSchemaUri = await import('../src/parts/GetSchemaUri/GetSchemaUri.ts')

beforeEach(() => {
  jest.resetAllMocks()
  jest.mocked(getJsonValidations).mockResolvedValue([])
})

test('tsconfig', async () => {
  const uri = '/test/tsconfig.json'
  expect(await GetSchemaUri.getSchemaUri(uri)).toBe('src/tsconfig.schema.json')
})

test('builtin settings', async () => {
  expect(await GetSchemaUri.getSchemaUri('app://settings.json')).toBe(
    GetSchemaUri.settingsSchemaUri,
  )
})

test('workspace settings', async () => {
  expect(await GetSchemaUri.getSchemaUri('/test/.vscode/settings.json')).toBe(
    GetSchemaUri.settingsSchemaUri,
  )
})

test('non-settings json file', async () => {
  expect(await GetSchemaUri.getSchemaUri('/test/mysettings.json')).toBe('')
})

test('declared schema', async () => {
  expect(
    await GetSchemaUri.getSchemaUri(
      'live-component-state:///7.json',
      '{\n  "$schema": "live-component-state:///schemas/7.json"\n}',
    ),
  ).toBe('live-component-state:///schemas/7.json')
})

test('declared schema overrides the file-name schema', async () => {
  expect(
    await GetSchemaUri.getSchemaUri(
      '/test/package.json',
      '{ "$schema": "file:///test/schema.json" }',
    ),
  ).toBe('file:///test/schema.json')
})

test('ignores a nested schema declaration', async () => {
  expect(
    await GetSchemaUri.getSchemaUri(
      '/test/state.json',
      '{ "nested": { "$schema": "file:///test/schema.json" } }',
    ),
  ).toBe('')
})

test('contributed schema', async () => {
  jest.mocked(getJsonValidations).mockResolvedValue([
    {
      fileMatch: ['.eslintrc'],
      url: 'https://json.schemastore.org/eslintrc',
    },
    {
      fileMatch: ['.prettierrc', '.prettierrc.json'],
      url: 'https://json.schemastore.org/prettierrc',
    },
  ])
  expect(await GetSchemaUri.getSchemaUri('/test/.prettierrc')).toBe(
    'https://json.schemastore.org/prettierrc',
  )
  expect(await GetSchemaUri.getSchemaUri('/test/.prettierrc.json')).toBe(
    'https://json.schemastore.org/prettierrc',
  )
  expect(await GetSchemaUri.getSchemaUri('/test/x.prettierrc')).toBe('')
})

test('declared schema overrides a contributed schema', async () => {
  jest.mocked(getJsonValidations).mockResolvedValue([
    {
      fileMatch: ['.prettierrc'],
      url: 'https://json.schemastore.org/prettierrc',
    },
  ])
  expect(
    await GetSchemaUri.getSchemaUri(
      '/test/.prettierrc',
      '{ "$schema": "file:///test/schema.json" }',
    ),
  ).toBe('file:///test/schema.json')
})

test('builtin package schema takes precedence over contributed schemas', async () => {
  jest.mocked(getJsonValidations).mockResolvedValue([
    {
      fileMatch: ['package.json'],
      url: '/test/extensions/builtin.prettier/schemas/package.schema.json',
    },
  ])
  expect(await GetSchemaUri.getSchemaUri('/test/package.json')).toBe(
    'src/package.schema.json',
  )
})

test('ignores unavailable json validation contributions', async () => {
  jest
    .mocked(getJsonValidations)
    .mockRejectedValue(new Error('command not found'))
  expect(await GetSchemaUri.getSchemaUri('/test/.prettierrc')).toBe('')
})
