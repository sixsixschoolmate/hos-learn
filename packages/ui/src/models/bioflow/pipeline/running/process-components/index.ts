import ProcessStepComponent from './1-steps.vue'
import ProcessInputComponent from './2-inputs.vue'
import ProcessSubtaskComponent from './3-subtasks.vue'
import ProcessResourceComponent from './4-resources.vue'

export const PROCESS_COMPONENTS = [ProcessStepComponent, ProcessInputComponent, ProcessSubtaskComponent, ProcessResourceComponent]

export type { FileRow, FeedInfo } from './input-views'
export type { PipelineRunningData } from './typing'
