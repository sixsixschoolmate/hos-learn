<script setup lang="ts">
import { NLog } from 'naive-ui'
import { BrMtLogger } from '@bios/ui-br'
import { getRequiredInject, useInstRef } from '@bios/utils/vue'
import { isStoppedCode } from '../task-digraph/status'

const getInjected = <T>(key: string) => getRequiredInject<T>(key, 'SubtaskLogs')

const getSubtaskLogs = getInjected<
  (
    pk: number,
    offsetInfo: [number, number]
  ) => Promise<{
    stdout: string
    stderr: string
    offsets: [number, number]
  }>
>('getSubtaskLogs')

const props = defineProps<{ subtask: BSubtask }>()
const subtask = toRef(props.subtask)

const stdoutRef = useInstRef('stdoutRef', NLog)
const stderrRef = useInstRef('stderrRef', NLog)

const offsetsRef = ref<[number, number]>([0, 0])
const stdoutTextRef = ref<string>('')
const stderrTextRef = ref<string>('')
const { cancel } = useRequest(
  async () => {
    const res = await getSubtaskLogs(subtask.value.id, offsetsRef.value)
    if (res.offsets[0] === offsetsRef.value[0] && res.offsets[1] === offsetsRef.value[1] && isStoppedCode(subtask.value.status)) {
      cancel()
      return
    }
    offsetsRef.value = res.offsets
    stdoutTextRef.value += res.stdout
    stderrTextRef.value += res.stderr
    // 延迟到 DOM 更新完成后再执行 scrollTo，保证内容高度已刷新
    nextTick(() => {
      stdoutRef.value.scrollTo({ position: 'bottom' })
      stderrRef.value.scrollTo({ position: 'bottom' })
    })
  },
  {
    pollingInterval: 500,
  }
)
</script>

<template>
  <div class="flex sx-2">
    <n-split direction="horizontal" :max="0.8" :min="0.2" :resize-trigger-size="8" class="split">
      <template #1>
        <BrMtLogger title="STDOUT">
          <n-log ref="stdoutRef" :rows="45" :log="stdoutTextRef" trim></n-log>
        </BrMtLogger>
      </template>
      <template #2>
        <BrMtLogger title="STDERR">
          <n-log ref="stderrRef" :rows="45" :log="stderrTextRef" trim></n-log>
        </BrMtLogger>
      </template>
    </n-split>
  </div>
</template>

<style scoped>
.split :deep(.n-split__resize-trigger) {
  background-color: transparent;
}
</style>
