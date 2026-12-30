import { runInTerminal } from '@lvce-editor/api'

/**
Runs `npm run <script>` in the integrated terminal from the package directory. The script name and directory are
passed as separate arguments, so they are never interpreted by a shell.
*/
export const runNpmScript = async (
  scriptName: unknown,
  directory: unknown,
): Promise<void> => {
  if (
    typeof scriptName !== 'string' ||
    scriptName === '' ||
    scriptName.startsWith('-')
  ) {
    throw new Error('Run npm script requires a script name')
  }
  if (typeof directory !== 'string' || directory === '') {
    throw new Error('Run npm script requires a package directory')
  }
  await runInTerminal({
    args: ['run', scriptName],
    command: 'npm',
    cwd: directory,
  })
}
