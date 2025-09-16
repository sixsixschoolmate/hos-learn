import { uniq } from 'lodash'
import { defineStore } from 'pinia'
import type { BrFileTreeSelectProps } from '@bios/ui-br'
import type { ShallowRef } from 'vue'

export const K_MERGE = '#merge'
export const K_REPEAT = '#default'
export const K_PLACEHOLDER = '________'

export interface Props {
  feeds: BFeedInfo[]
  files: BFileRow[]
  volumeTreeOptions?: BrFileTreeSelectProps
}

export const useFileRowStore = defineStore('input-sample-list', () => {
  const inited = ref(false)
  const volumeTreeOptions = shallowRef<BrFileTreeSelectProps>()

  const editingMode = useLocalStorage('bios-pipeline-run-input-mode', 'ui')
  const editingError = ref<string | null>(null)
  const hasEditingError = computed(() => editingError.value !== null)

  const feeds = ref<BFeedInfo[]>([])
  const files = ref<BFileRow[]>([])

  const repeatNames = computed(() => {
    const names = uniq(files.value.map(r => r.Repeat)).filter(k => k !== K_MERGE)
    return names.length === 0 ? [K_REPEAT] : names
  })

  const emit = shallowRef<() => void>() as ShallowRef<() => void>
  const init = (props: Props, emitFiles: (_: BFileRow[]) => void) => {
    feeds.value = [...props.feeds]
    files.value = [...props.files]
    volumeTreeOptions.value = props.volumeTreeOptions
    emit.value = () => emitFiles(files.value)
    inited.value = true
  }

  return {
    inited,
    init,
    /** 由 `InputSampleList` 组件将 `files` 数据同步给其父组件 */
    emit,

    editingMode,
    editingError,
    hasEditingError,

    /** 当前用户可用的数据卷的文件树配置 */
    volumeTreeOptions,
    //== 运行步骤相关 ==//
    /** 用户输入文件组元信息 */
    feeds,
    /** 用户输入文件列表 */
    files,
    /** 包括 #default 在内的样本名称列表 */
    repeatNames,
  }
})
