import { beforeEach, expect, jest, test } from '@jest/globals'

jest.unstable_mockModule('@lvce-editor/api', () => ({
  getConfigurationDefinitions: jest.fn(),
  getJsonValidations: jest.fn(),
  readFile: jest.fn(),
}))

const { readFile } = await import('@lvce-editor/api')
const LoadSchema = await import('../src/parts/LoadSchema/LoadSchema.ts')

beforeEach(() => {
  jest.resetAllMocks()
})

test('loads custom protocol schemas through the file system API', async () => {
  jest.mocked(readFile).mockResolvedValue('{"type":"object"}')

  await expect(
    LoadSchema.loadSchema('live-component-state:///schemas/7.json'),
  ).resolves.toEqual({ type: 'object' })
  expect(readFile).toHaveBeenCalledWith(
    'live-component-state:///schemas/7.json',
  )
})

test('rejects non-string custom protocol schema content', async () => {
  jest.mocked(readFile).mockResolvedValue(undefined as unknown as string)

  await expect(
    LoadSchema.loadSchema('live-component-state:///schemas/7.json'),
  ).rejects.toThrow('Expected schema content to be a string, got undefined')
})

test('loads contributed file system schemas through the file system API', async () => {
  jest.mocked(readFile).mockResolvedValue('{"type":"string"}')

  await expect(
    LoadSchema.loadSchema('/test/extensions/builtin.a/schemas/a.schema.json'),
  ).resolves.toEqual({ type: 'string' })
  expect(readFile).toHaveBeenCalledWith(
    '/test/extensions/builtin.a/schemas/a.schema.json',
  )
})

test('loads windows file system schemas through the file system API', async () => {
  jest.mocked(readFile).mockResolvedValue('{}')

  await expect(
    LoadSchema.loadSchema('C:/extensions/builtin.a/schemas/a.schema.json'),
  ).resolves.toEqual({})
  expect(readFile).toHaveBeenCalledWith(
    'C:/extensions/builtin.a/schemas/a.schema.json',
  )
})

test('fetches json.schemastore.org schemas from www.schemastore.org', async () => {
  const fetchMock = jest.fn<typeof fetch>(async () =>
    Response.json({ type: 'object' }),
  )
  const originalFetch = globalThis.fetch
  globalThis.fetch = fetchMock
  try {
    await expect(
      LoadSchema.loadSchema('https://json.schemastore.org/prettierrc'),
    ).resolves.toEqual({ type: 'object' })
  } finally {
    globalThis.fetch = originalFetch
  }
  expect(fetchMock).toHaveBeenCalledWith(
    'https://www.schemastore.org/prettierrc',
  )
})
