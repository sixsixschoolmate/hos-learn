<script setup lang="ts" generic="T extends BaseModel">
import type { BaseModel } from '@bios/interfaces/models';
import type { ApiSetInfo } from '@bios/interfaces/apiset';
import { formatMillisecondsEx } from '@bios/utils/date';
import { useOperationButtonGroup } from '../data-table';

const props = defineProps<{
  record?: T | undefined
  operationKeys: string[]
  apiSet: ApiSetInfo<T>
  width?: number
}>()

const router = useRouter()
const { render } = useOperationButtonGroup(props.operationKeys, {
  routeKey: 'modules', obpm: false, apiSet: props.apiSet!,
  onDestroySuccess: () => setTimeout(() => router.replace('/' + props.apiSet.routeKey), 300)
})
</script>

<template>
  <div v-if="record" class="w-full">
    <!-- header -->
    <div :class="record.name ? 'mb-4' : 'mb-0'">
      <!-- title -->
      <div class="fx-b">
        <!-- title & subtitle -->
        <div class="fx-l items-end sx-4">
          <span class="font-extrabold text-24px">{{ record.name }}</span>
          <span class="sx-1">
            <n-tag type="info">
              C {{ record.created_by?.name }} {{ formatMillisecondsEx(record.created_at) }}
            </n-tag>
            <n-tag type="info">
              U {{ record.updated_by?.name }} {{ formatMillisecondsEx(record.updated_at) }}
            </n-tag>
            <template v-if="record.tags">
              <n-tag v-for="t in record.tags" type="success">{{ t.label }}</n-tag>
            </template>
            <slot name="extra-subtitle"></slot>
          </span>
        </div>
        <div>
          <slot name="operations">
            <component :is="render(record)" />
          </slot>
        </div>
      </div>
      <!-- desc -->
      <div class="text-12px text-gray-500">{{ record.description }}</div>
    </div>
    <div :style="{ width: width ? `${width}px` : '100%' }">
      <slot></slot>
    </div>
  </div>
</template>
