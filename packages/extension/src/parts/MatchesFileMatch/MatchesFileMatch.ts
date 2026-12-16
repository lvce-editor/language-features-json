const regexSpecialCharacters = /[$()+.[\]\\^|]/

const globToRegexSource = (pattern: string): string => {
  let source = ''
  let groupDepth = 0
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i]
    if (char === '*') {
      if (pattern[i + 1] === '*') {
        source += '.*'
        i++
        if (pattern[i + 1] === '/') {
          source = source.slice(0, -2) + '(?:.*/)?'
          i++
        }
      } else {
        source += '[^/]*'
      }
    } else if (char === '?') {
      source += '[^/]'
    } else if (char === '{') {
      groupDepth++
      source += '(?:'
    } else if (char === '}' && groupDepth > 0) {
      groupDepth--
      source += ')'
    } else if (char === ',' && groupDepth > 0) {
      source += '|'
    } else if (regexSpecialCharacters.test(char)) {
      source += `\\${char}`
    } else {
      source += char
    }
  }
  return source + ')'.repeat(groupDepth)
}

const normalizePath = (uri: string): string => {
  const withoutQuery = uri.replace(/[?#].*$/, '')
  return withoutQuery.replaceAll('\\', '/')
}

const getBaseName = (path: string): string => {
  return path.slice(path.lastIndexOf('/') + 1)
}

const matchesPattern = (path: string, pattern: string): boolean => {
  const normalizedPattern = pattern.replace(/^\.\//, '')
  if (!normalizedPattern.includes('/')) {
    const regex = new RegExp(`^${globToRegexSource(normalizedPattern)}$`)
    return regex.test(getBaseName(path))
  }
  const withoutLeadingSlash = normalizedPattern.replace(/^\/+/, '')
  const regex = new RegExp(`(?:^|/)${globToRegexSource(withoutLeadingSlash)}$`)
  return regex.test(path)
}

/**
 * Checks whether a document uri matches the `fileMatch` patterns of a
 * `jsonValidation` contribution. Patterns without a slash match the file name,
 * other patterns match the end of the path. Patterns starting with `!` exclude
 * matching files.
 */
export const matchesFileMatch = (
  uri: string,
  fileMatch: readonly string[],
): boolean => {
  const path = normalizePath(uri)
  let matches = false
  for (const pattern of fileMatch) {
    if (pattern.startsWith('!')) {
      if (matchesPattern(path, pattern.slice(1))) {
        return false
      }
    } else if (!matches && matchesPattern(path, pattern)) {
      matches = true
    }
  }
  return matches
}
