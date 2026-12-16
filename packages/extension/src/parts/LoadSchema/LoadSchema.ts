import { readFile } from '@lvce-editor/api'
import * as GetSchemaAbsoluteUri from '../GetSchemaAbsoluteUri/GetSchemaAbsoluteUri.ts'
import { getSchemaFetchUrl } from '../GetSchemaFetchUrl/GetSchemaFetchUrl.ts'
import * as GetSchemaUri from '../GetSchemaUri/GetSchemaUri.ts'
import { isFileSystemSchemaUri } from '../IsFileSystemSchemaUri/IsFileSystemSchemaUri.ts'
import * as LoadSettingsSchema from '../LoadSettingsSchema/LoadSettingsSchema.ts'

const readSchema = async (uri: string): Promise<unknown> => {
  const content = await readFile(uri)
  if (typeof content !== 'string') {
    throw new TypeError(
      `Expected schema content to be a string, got ${typeof content}`,
    )
  }
  return JSON.parse(content)
}

export const loadSchema = async (schemaUri: string): Promise<unknown> => {
  if (!schemaUri) {
    return {}
  }
  if (schemaUri === GetSchemaUri.settingsSchemaUri) {
    return LoadSettingsSchema.loadSettingsSchema()
  }
  if (isFileSystemSchemaUri(schemaUri)) {
    return readSchema(schemaUri)
  }
  const absoluteUrl = GetSchemaAbsoluteUri.getSchemaAbsoluteUrl(schemaUri)
  const protocol = new URL(absoluteUrl).protocol
  if (protocol === 'live-component-state:') {
    return readSchema(absoluteUrl)
  }
  const response = await fetch(getSchemaFetchUrl(absoluteUrl))
  if (!response.ok) {
    throw new Error(response.statusText)
  }
  const result = await response.json()
  return result
}
