<script setup lang="ts">
import { BrTooltip, BrMovableListReorderItem } from '@bios/ui-br'

defineProps<{
  id: number | string | symbol
  text: string
  index: number
  moveCard: (dragIndex: number, hoverIndex: number) => void
}>()
</script>

<template>
  <BrMovableListReorderItem :id="id" :index="index" :move-card="moveCard">
    <div class="w-full flex">
      <BrTooltip content="Current Index">
        <n-tag size="large" type="info" w="64px" class="fx-c rounded-l-full">{{ index }}</n-tag>
      </BrTooltip>
      <n-tag size="large" w="full" ml="[-1px]" class="cursor-move overflow-hidden">{{ text }}</n-tag>
      <BrTooltip content="Raw Index">
        <n-tag size="large" type="error" w="64px" ml="[-1px]" class="fx-c rounded-r-full">{{ id }}</n-tag>
      </BrTooltip>
    </div>
  </BrMovableListReorderItem>
</template>
