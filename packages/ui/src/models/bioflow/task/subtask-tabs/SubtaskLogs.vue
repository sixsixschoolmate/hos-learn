<script setup lang="ts">
import { BrMtLogger } from '@bios/ui-br'

interface Props { subtask: BSubtask }
const props = defineProps<Props>()
const subtask = toRef(props, 'subtask')
console.log('subtask in SubtaskLogs:', subtask)
</script>

<template>
  <div class="flex sx-2">
    <BrMtLogger title="STDOUT">
      <n-log ref="stdoutRef" :rows="45" :log="''" trim></n-log>
    </BrMtLogger>
    <BrMtLogger title="STDERR">
      <n-log ref="stderrRef" :rows="45" :log="''" trim></n-log>
    </BrMtLogger>
  </div>
</template>
