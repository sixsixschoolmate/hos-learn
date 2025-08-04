import './use-lang-bvt'
import type { App } from 'vue'
import { VueMonacoEditorPlugin } from './use-editor'

export const use = (app: App) => {
  app.use(VueMonacoEditorPlugin)
}
