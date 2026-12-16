const windowsPathPattern = /^[A-Za-z]:[\\/]/

/**
 * Schemas contributed by local extensions are resolved to file system paths.
 */
export const isFileSystemSchemaUri = (schemaUri: string): boolean => {
  if (schemaUri.startsWith('file://')) {
    return true
  }
  if (windowsPathPattern.test(schemaUri)) {
    return true
  }
  return schemaUri.startsWith('/') && !schemaUri.startsWith('//')
}
