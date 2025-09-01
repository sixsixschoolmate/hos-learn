<script setup lang="ts">
import { useDevMode, useInstRef } from '@bios/utils/vue'
import { X6Editor } from '../../x6-editor'
import { K_MERGE, K_REPEAT, K_PLACEHOLDER, type FileRow, type FeedInfo } from './input-views'

type VT = {
  steps: BPipelineStep[]
  feeds: FeedInfo[]
  files: FileRow[]
  // feedInfoData: X6FeedInfoData
}
const props = defineProps<{
  value: VT
  pipeline: BPipeline
  modules: BModule[]
}>()
const emit = defineEmits<{
  (e: 'update:value', v: VT): void
}>()

const inst = useInstRef('inst', X6Editor)
const { isDevMode } = useDevMode()
type ErrorItem = { step: BPipelineStep, param: BModuleParam, message: string }
const validationErrors = shallowRef<ErrorItem[]>([])
const validate = async () => {
  const { steps, feedInfoData } = inst.value.getData()

  if (!isDevMode.value) {
    const errors: ErrorItem[] = []
    steps.forEach(step => {
      step.module.params.forEach(param => {
        const addError = (message: string) => errors.push({ step, param, message })
        if (param.is_input) {
          const st = {
            feed: step.feeds.filter(feed => feed.param.name === param.name && !isEmpty(feed.source)).length,
            dep: step.dependencies.filter(dep => dep.inkey.name === param.name).length
          }
          // 每一个必须输入参数都必须存在输入源
          if (param.required) {
            if (st.feed + st.dep === 0) {
              addError(`${step.name}.${param.name} 是必须输入参数, 但是没有指定输入源或者依赖源`)
            }
          }
          // 非列表输入参数最多只能存在一个输入源（必须参数=1, 可选参数≤1）
          if (!param.name.endsWith('list')) {
            if (st.feed + st.dep > 1) {
              addError(`${step.name}.${param.name} 是非列表类型的输入参数, 不允许存在多个输入源或者依赖源`)
            }
          }
        } else if (param.is_output) { }
        else {
          const info = step.params.find(x => x.name === param.name)
          if (param.required) {
            const adderr = () => addError(`${step.name}.${param.name} 是必须参数, 但是没有指定有效的参数值`)
            if (info === undefined) adderr()
            else if (param.type === 'str' && isEmpty(info.value)) adderr()
            else if (param.type.endsWith('list') && info.value.length === 0) adderr()
          }
        }
      })
    })
    validationErrors.value = errors
  }

  // 生成默认文件列表
  const feedConfs: FeedInfo[] = []
  const defaultFileRows: FileRow[] = []
  Object.keys(feedInfoData.merge).forEach(feed => {
    feedConfs.push({ name: feed, type: 'merge' })
    defaultFileRows.push({ Repeat: K_MERGE, Feed: feed, FilePath: K_PLACEHOLDER })
  })
  Object.keys(feedInfoData.repeat).forEach(feed => {
    feedConfs.push({ name: feed, type: 'repeat' })
    defaultFileRows.push({ Repeat: K_REPEAT, Feed: feed, FilePath: K_PLACEHOLDER })
  })

  if (validationErrors.value.length > 0) {
    // validationErrors.value.forEach(d => console.log(d.message, d))
    return Promise.reject("步骤未就绪")
  }

  const data = props.value
  data.steps = steps
  data.feeds = feedConfs
  data.files = defaultFileRows
  emit('update:value', data)
  return Promise.resolve(true)
}

defineExpose({ validate })
</script>

<template>
  <div>
    <div v-if="validationErrors.length > 0" class="fixed">
      <n-card content-style="padding: 8px;">
        <n-text>此步骤未就绪! 你必须先解决下面的这些问题:</n-text>
        <template v-for="(error, index) in validationErrors">
          <div class="fx-l sx-2">
            <i-emojione-v1-loudly-crying-face />
            <n-text type="error">[{{ index + 1 }}] {{ error.message }}</n-text>
          </div>
        </template>
      </n-card>
    </div>
    <X6Editor ref="inst" scene="run" :steps="pipeline.steps" :modules="modules"
      :uid="`RunningSteps-${pipeline.uuid}`" />
  </div>
</template>
