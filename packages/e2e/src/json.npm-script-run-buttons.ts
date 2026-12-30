import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'json.npm-script-run-buttons'

// Skipped until @lvce-editor/server and @lvce-editor/static-server 0.131.4+ ship the editor gutter command buttons.
// The 0.113.6 editor used by this repository's e2e harness renders no command decorations (verified: 0 buttons),
// and 0.131.4 changes the json settings colorTheme completion (json.settings-color-theme-completion fails).
export const skip = 1

export const test: Test = async ({
  expect,
  FileSystem,
  Locator,
  Main,
  Workspace,
}) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/package.json`
  const text =
    '{\n  "name": "app",\n  "scripts": {\n    "build": "tsc",\n    "build:static": "node build.js"\n  }\n}'
  await FileSystem.writeFile(uri, text)
  await Workspace.setPath(tmpDir)
  await Main.openUri(uri)

  const runButtons = Locator('.EditorGutterDecorationCommand')
  await expect(runButtons).toHaveCount(2)
  await expect(runButtons.nth(0)).toHaveAttribute('title', 'Run build')
  await expect(runButtons.nth(1)).toHaveAttribute('title', 'Run build:static')
}
