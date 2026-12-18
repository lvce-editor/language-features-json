import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'json.settings-property-completion-comma'

export const test: Test = async ({
  Editor,
  EditorCompletion,
  FileSystem,
  Main,
  Workspace,
}) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/settings.json`
  await FileSystem.writeFile(uri, '{\n\n"editor.lineHeight": 20}')
  await Workspace.setPath(tmpDir)
  await Main.openUri(uri)
  await Editor.shouldHaveText('{\n\n"editor.lineHeight": 20}')
  await Editor.setCursor(1, 0)
  await Editor.shouldHaveSelections(new Uint32Array([1, 0, 1, 0]))

  await Editor.openCompletion()
  await EditorCompletion.selectIndex(1)

  await Editor.shouldHaveText(
    '{\n"editor.cache": true,\n"editor.lineHeight": 20}',
  )
  await Editor.shouldHaveSelections(new Uint32Array([1, 16, 1, 20]))
}
