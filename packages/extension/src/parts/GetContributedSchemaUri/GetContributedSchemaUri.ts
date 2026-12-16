import { getJsonValidations } from '@lvce-editor/api'
import { matchesFileMatch } from '../MatchesFileMatch/MatchesFileMatch.ts'

export const getContributedSchemaUri = async (uri: string): Promise<string> => {
  let jsonValidations: Awaited<ReturnType<typeof getJsonValidations>>
  try {
    jsonValidations = await getJsonValidations()
  } catch {
    // Older hosts may not provide extension contributions.
    return ''
  }
  for (const jsonValidation of jsonValidations) {
    if (matchesFileMatch(uri, jsonValidation.fileMatch)) {
      return jsonValidation.url
    }
  }
  return ''
}
