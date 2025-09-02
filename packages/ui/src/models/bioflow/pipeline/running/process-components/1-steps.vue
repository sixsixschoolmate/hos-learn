<script setup lang="ts">
import { uniq } from 'lodash'
import { useDevMode, useInstRef } from '@bios/utils/vue'
import { hashObject } from '@bios/utils/exjs'
import { X6Editor } from '../../x6-editor'
import { createFileRow, K_MERGE, K_REPEAT, type FileRow, type FeedInfo } from './input-views'
import { useProcessStore } from './store'

type ErrorItem = { step: BPipelineStep, param: BModuleParam, message: string }
const sort = (data: FeedInfo[]) => data.sort((a, b) => a.name.localeCompare(b.name))
const hash = (data: FeedInfo[]) => hashObject(sort(data))

const store = useProcessStore()
const guid = computed(() => `RunningStepGraph-${store.pipeline.id}`)

const inst = useInstRef('inst', X6Editor)
const { isDevMode } = useDevMode()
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
    defaultFileRows.push(createFileRow(K_MERGE, feed))
  })
  Object.keys(feedInfoData.repeat).forEach(feed => {
    feedConfs.push({ name: feed, type: 'repeat' })
    defaultFileRows.push(createFileRow(K_REPEAT, feed))
  })

  if (validationErrors.value.length > 0) {
    return Promise.reject("步骤未就绪")
  }

  console.log(hash(feedConfs) !== hash(store.feeds), store.feeds, feedConfs)
  // 第一次验证步骤1时直接赋值
  if (store.files.length === 0) {
    store.files = defaultFileRows
    store.feeds = feedConfs
  }
  else if (hash(feedConfs) !== hash(store.feeds)) {
    const repeatNames = uniq(store.files.map(r => r.Repeat)).filter(k => k !== K_MERGE)
    const currMergeFeeds = feedConfs.filter(f => f.type === 'merge').map(f => f.name)
    const currRepeatFeeds = feedConfs.filter(f => f.type === 'repeat').map(f => f.name)
    const prevMergeFeeds = store.feeds.filter(f => f.type === 'merge').map(f => f.name)
    const prevRepeatFeeds = store.feeds.filter(f => f.type === 'repeat').map(f => f.name)
    const newMergeFeeds = currMergeFeeds.filter(f => !prevMergeFeeds.includes(f))
    const newRepeatFeeds = currRepeatFeeds.filter(f => !prevRepeatFeeds.includes(f))
    const removedMergeFeeds = prevMergeFeeds.filter(f => !currMergeFeeds.includes(f))
    const removedRepeatFeeds = prevRepeatFeeds.filter(f => !currRepeatFeeds.includes(f))
    store.files = [
      // 遗留的merge样本文件行
      ...store.files.filter(r => r.Repeat === K_MERGE && !removedMergeFeeds.includes(r.Feed)),
      // 新增的merge样本文件行
      ...newMergeFeeds.map(feed => createFileRow(K_MERGE, feed)),
      // 遗留的repeat样本文件行
      ...store.files.filter(r => r.Repeat !== K_MERGE && !removedRepeatFeeds.includes(r.Feed)),
      // 新增的repeat样本文件行
      ...newRepeatFeeds.map(feed => repeatNames.map(repeat => createFileRow(repeat, feed))).flat(),
    ]
    store.feeds = feedConfs
  }
  store.steps = steps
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
    <X6Editor ref="inst" :steps="store.pipeline.steps" :modules="store.modules" :guid="guid" />
  </div>
</template>
