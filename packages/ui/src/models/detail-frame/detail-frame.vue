<script setup lang="ts" generic="T extends BDataModel">
import type { OperationKeyType } from '@bios/ui/models';
// import { formatMillisecondsEx } from '@bios/utils/date';
import { PosterModal, useOperationButtonGroup } from '../data-table';
import { computedRef } from '@bios/utils/vue';

const props = defineProps<{
  bcKey: BreadCrumbKey
  record?: T | undefined
  operationKeys: OperationKeyType[]
  api: ApiType<T>
  width?: number
}>()
const emit = defineEmits<{ (e: 'update:record', _1: T): void }>()
const bc = BIOS.getBreadCrumbData(props.bcKey)

const router = useRouter()
const record = computedRef(() => props.record)

const { render, posterData, posterImgId } = useOperationButtonGroup(props.operationKeys, {
  ckey: bc.ckey, obpm: false, api: props.api!,
  // 删除成功时从路由栈上将本页面替换成资源列表页
  onDestroySuccess: () => setTimeout(() => router.replace('/' + bc.ckey), 300)
})

const onUploadPosterFinish = ({ success, path }: { success: boolean; path?: string }) => {
  if (record.value && success && path) {
    record.value.poster = path
    emit('update:record', record.value)
  }
}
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
            <!-- <n-tag type="info">
              C {{ record.creator?.name }} {{ formatMillisecondsEx(record.created_at) }}
            </n-tag>
            <n-tag type="info">
              U {{ record.updater?.name }} {{ formatMillisecondsEx(record.updated_at) }}
            </n-tag> -->
            <template v-if="record.tags">
              <n-tag v-for="t in record.tags" type="success">{{ t.label }}</n-tag>
            </template>
          </span>
          <slot name="extra-subtitle"></slot>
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
  <template v-if="posterData">
    <PosterModal :data="posterData" :view-options="{ imgId: posterImgId! }"
      :edit-options="{ upload: (r, f) => api.uploadPoster(r.id, f) }" @finish="(_1, _2) => onUploadPosterFinish(_2)" />
  </template>
</template>
