<script setup lang="ts" generic="T extends BDataModel">
import type { UploadFileInfo } from 'naive-ui'
import { BrSubmitCard } from '@bios/ui-br'

const props = defineProps<{ api: ApiType<T> }>()
const fileList = ref<UploadFileInfo[]>([])

const logs = ref<string[]>([])
const save = async () => {
  if (fileList.value.length === 0) {
    BIOS.$message.error('请先上传文件')
    return
  }
  const files = fileList.value.map(f => f.file!)
  await props.api.importInstances<T>(files, {
    onfinish: ({ ok, message, data }) => {
      if (ok) logs.value.push(`导入成功: name=${data?.name}, id=${data?.id}, uuid=${data?.uuid}`)
      else logs.value.push(`导入失败: ${message}`)
    }
  })
  fileList.value = []
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <n-upload v-model:file-list="fileList" multiple>
      <n-upload-dragger>
        <div style="margin-bottom: 12px">
          <i-clarity-upload-line class="w-64px h-64px" />
        </div>
        <n-text style="font-size: 16px">点击或者拖动文件到该区域来上传</n-text>
      </n-upload-dragger>
    </n-upload>
  </BrSubmitCard>
  <template v-if="logs.length > 0" v-for="(log, idx) in logs" :key="idx">
    <div>[{{ idx + 1 }}] {{ log }}</div>
  </template>
</template>
