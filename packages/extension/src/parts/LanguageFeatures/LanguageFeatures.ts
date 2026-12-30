import {
  registerCommand,
  registerCompletionProvider,
  registerDiagnosticProvider,
  registerDocumentSymbolProvider,
  registerEditorGutterDecorationProvider,
  registerHoverProvider,
  registerSelectionProvider,
} from '@lvce-editor/api'
import * as CompletionProvider from '../CompletionProvider/CompletionProvider.ts'
import * as DiagnosticProvider from '../DiagnosticProvider/DiagnosticProvider.ts'
import * as DocumentSymbolProvider from '../DocumentSymbolProvider/DocumentSymbolProvider.ts'
import * as HoverProvider from '../HoverProvider/HoverProvider.ts'
import * as NpmScriptRunButtons from '../NpmScriptRunButtons/NpmScriptRunButtons.ts'
import * as RunNpmScript from '../RunNpmScript/RunNpmScript.ts'
import * as SelectionProvider from '../SelectionProvider/SelectionProvider.ts'

export const register = (): void => {
  registerSelectionProvider(SelectionProvider)
  registerCompletionProvider(CompletionProvider)
  registerDiagnosticProvider(DiagnosticProvider)
  registerHoverProvider(HoverProvider)
  registerDocumentSymbolProvider(DocumentSymbolProvider)
  registerEditorGutterDecorationProvider({
    id: NpmScriptRunButtons.id,
    provideEditorGutterDecorations:
      NpmScriptRunButtons.provideEditorGutterDecorations,
  })
  registerCommand({
    execute: RunNpmScript.runNpmScript,
    id: NpmScriptRunButtons.commandId,
  })
}
