import { expect, test } from '@jest/globals'
import { matchesFileMatch } from '../src/parts/MatchesFileMatch/MatchesFileMatch.ts'

test('matches a file name', () => {
  expect(matchesFileMatch('/test/.prettierrc', ['.prettierrc'])).toBe(true)
  expect(matchesFileMatch('file:///test/.prettierrc', ['.prettierrc'])).toBe(
    true,
  )
  expect(matchesFileMatch('C:\\test\\.prettierrc', ['.prettierrc'])).toBe(true)
})

test('does not match a different file name', () => {
  expect(matchesFileMatch('/test/.prettierrc.json', ['.prettierrc'])).toBe(
    false,
  )
  expect(matchesFileMatch('/test/a.prettierrc', ['.prettierrc'])).toBe(false)
  expect(matchesFileMatch('/test/xprettierrc', ['.prettierrc'])).toBe(false)
})

test('matches any of multiple patterns', () => {
  expect(
    matchesFileMatch('/test/.prettierrc.json', [
      '.prettierrc',
      '.prettierrc.json',
    ]),
  ).toBe(true)
})

test('matches wildcards', () => {
  expect(
    matchesFileMatch('/test/tsconfig.base.json', ['tsconfig.*.json']),
  ).toBe(true)
  expect(matchesFileMatch('/test/tsconfig-a.json', ['tsconfig-*.json'])).toBe(
    true,
  )
  expect(matchesFileMatch('/test/tsconfig.json', ['tsconfig.*.json'])).toBe(
    false,
  )
  expect(matchesFileMatch('/test/a1.json', ['a?.json'])).toBe(true)
})

test('matches brace alternatives', () => {
  expect(matchesFileMatch('/test/.babelrc.json', ['.babelrc{,.json}'])).toBe(
    true,
  )
  expect(matchesFileMatch('/test/.babelrc', ['.babelrc{,.json}'])).toBe(true)
})

test('matches patterns with a path', () => {
  expect(
    matchesFileMatch('/test/.vscode/launch.json', ['.vscode/launch.json']),
  ).toBe(true)
  expect(
    matchesFileMatch('/test/.vscode/launch.json', ['/.vscode/launch.json']),
  ).toBe(true)
  expect(matchesFileMatch('/test/launch.json', ['.vscode/launch.json'])).toBe(
    false,
  )
  expect(
    matchesFileMatch('/test/a/b/c/config.json', ['**/b/**/config.json']),
  ).toBe(true)
  expect(matchesFileMatch('/test/b/config.json', ['**/b/**/config.json'])).toBe(
    true,
  )
})

test('excludes negated patterns', () => {
  expect(
    matchesFileMatch('/test/tsconfig.json', ['*.json', '!tsconfig.json']),
  ).toBe(false)
  expect(
    matchesFileMatch('/test/other.json', ['*.json', '!tsconfig.json']),
  ).toBe(true)
})

test('escapes regex characters', () => {
  expect(matchesFileMatch('/test/a+b.json', ['a+b.json'])).toBe(true)
  expect(matchesFileMatch('/test/aab.json', ['a+b.json'])).toBe(false)
})
