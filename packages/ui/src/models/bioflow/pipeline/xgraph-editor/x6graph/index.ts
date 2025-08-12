import './types'
export * from './custom-nodes'

import { default as XGraphCore } from './index.vue'
export type XGraphCoreInst = InstanceType<typeof XGraphCore>
export { XGraphCore }
