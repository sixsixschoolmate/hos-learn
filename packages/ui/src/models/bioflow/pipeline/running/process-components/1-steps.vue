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
const validate = async () => {
  const { steps, feedInfoData } = inst.value.getData()

  const errors = [] as { step: X6Step; param: BModuleParam; reason: string }[]

  if (!isDevMode.value) {
    steps.forEach(step => {
      step.module.params.forEach(param => {
        if (param.is_input) {
          const st = {
            feed: step.feeds.filter(feed => feed.param.name === param.name && !isEmpty(feed.source)).length,
            dep: step.dependencies.filter(dep => dep.inkey.name === param.name).length
          }
          // 每一个必须输入参数都必须存在输入源
          if (param.required) {
            if (st.feed + st.dep === 0) {
              errors.push({ step, param, reason: '必须输入参数没有输入源和依赖源' })
            }
          }
          // 非列表输入参数最多只能存在一个输入源（必须参数=1, 可选参数≤1）
          if (!param.name.endsWith('list')) {
            if (st.feed + st.dep > 1) {
              errors.push({ step, param, reason: '非列表输入参数不允许存在多个输入源和依赖源' })
            }
          }
        } else if (param.is_output) { }
        else {
          const info = step.params.find(x => x.name === param.name)
          if (param.required) {
            if (info === undefined || isEmpty(info.value)) {
              errors.push({ step, param, reason: '必须参数没有指定有效参数值' })
            }
          }
        }
      })
    })
  }

  errors.forEach(e => { console.log(e.step.name, e.param.name, e.reason, e) })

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

  if (errors.length > 0) {
    return Promise.reject("步骤未就绪")
  } else {
    const data = props.value
    data.steps = steps
    // data.feedInfoData = feedInfoData
    data.feeds = feedConfs
    data.files = defaultFileRows
    emit('update:value', data)
    return Promise.resolve(true)
  }
}

defineExpose({ validate })
</script>

<template>
  <div>
    <X6Editor ref="inst" scene="run" :steps="pipeline.steps" :modules="modules"
      :uid="`RunningSteps-${pipeline.uuid}`" />
  </div>
</template>
