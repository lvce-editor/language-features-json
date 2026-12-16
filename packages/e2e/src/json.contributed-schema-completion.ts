import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'json.contributed-schema-completion'

export const test: Test = async ({
  Editor,
  EditorCompletion,
  expect,
  FileSystem,
  Locator,
  Main,
  Workspace,
}) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/.testrc`
  await FileSystem.writeFile(uri, '{\n  \n}')
  await Workspace.setPath(tmpDir)
  await Main.openUri(uri)
  await Editor.setCursor(1, 2)

  // act
  await Editor.openCompletion()

  // assert
  const items = Locator('.EditorCompletionItem')
  await expect(items).toHaveCount(1)
  await expect(items.nth(0)).toHaveText('semi')
  await EditorCompletion.selectIndex(0)
  await Editor.shouldHaveText('{\n  "semi": true\n}')
}
