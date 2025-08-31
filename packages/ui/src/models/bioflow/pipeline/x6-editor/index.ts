import { getTeleport } from '@antv/x6-vue-shape'

import './x6-types'
import X6Editor from './x6-editor.vue'
import { registerCustomNodes } from './x6-custom-nodes/register'

export type X6EditorInstType = InstanceType<typeof X6Editor>
export { X6Editor, getTeleport, registerCustomNodes }
