import { expect, test } from '@jest/globals'
import { getSchemaFetchUrl } from '../src/parts/GetSchemaFetchUrl/GetSchemaFetchUrl.ts'

test('requests json.schemastore.org schemas from www.schemastore.org', () => {
  expect(getSchemaFetchUrl('https://json.schemastore.org/prettierrc')).toBe(
    'https://www.schemastore.org/prettierrc',
  )
})

test('keeps other schema urls', () => {
  expect(getSchemaFetchUrl('https://www.schemastore.org/prettierrc.json')).toBe(
    'https://www.schemastore.org/prettierrc.json',
  )
  expect(getSchemaFetchUrl('http://localhost:3000/schema.json')).toBe(
    'http://localhost:3000/schema.json',
  )
})
