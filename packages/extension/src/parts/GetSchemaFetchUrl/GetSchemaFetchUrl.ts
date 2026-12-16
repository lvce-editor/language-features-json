const schemaStoreRedirectHost = 'json.schemastore.org'
const schemaStoreHost = 'www.schemastore.org'

/**
 * json.schemastore.org redirects to www.schemastore.org without CORS headers,
 * so browsers reject the redirect. Request the redirect target directly.
 */
export const getSchemaFetchUrl = (absoluteUrl: string): string => {
  const url = new URL(absoluteUrl)
  if (url.protocol !== 'https:' || url.host !== schemaStoreRedirectHost) {
    return absoluteUrl
  }
  url.host = schemaStoreHost
  return url.toString()
}
