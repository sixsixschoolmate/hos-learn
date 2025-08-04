/** monaco-editor 提供的接口 */
import { editor, Position } from 'monaco-editor'

/** 代码编辑器（还有个 DiffEditor） */
export type CodeEditor = editor.ICodeEditor
export type TextModel = editor.ITextModel

export type {
  /** 光标位置对象 */
  Position,
}

export interface IBrMonacoEditor {
  getCodeEditor(): CodeEditor
  insertText(text: string): [Position, Position]
}
