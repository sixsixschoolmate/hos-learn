<script setup lang="ts">
import type { FileNode } from './typing'
import { formatMilliseconds } from '@bios/utils/date'
defineProps<{ fnode: FileNode }>()
</script>

<template>
  <span class="sx-2">
    <template v-if="fnode.ftype === 'S_IFDIR'"></template>
    <template v-else>
      <span>{{ fnode.size_h }}</span>
    </template>
    <span>{{ fnode.mod_h }}</span>
    <span>{{ formatMilliseconds(fnode.mtime) }}</span>
  </span>
</template>

<style scoped>
span {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Courier New', monospace;
  font-size: 0.875rem;
}
</style>
