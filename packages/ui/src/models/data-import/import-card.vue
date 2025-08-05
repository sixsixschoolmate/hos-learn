<script setup lang="ts" generic="T extends BaseDataModel">
import type { UploadFileInfo } from 'naive-ui'
import { BrSubmitCard } from '@bios/ui-br'

const props = defineProps<{ api: ApiType<T> }>()
const fileList = ref<UploadFileInfo[]>([])
const errors = ref<{ ok: boolean; message: string }[]>([])

const save = async () => {
  if (fileList.value.length === 0) {
    BIOS.$message.error('请先上传文件')
    return
  }
  try {
    const res = await BIOS.await(() => props.api.imports(fileList.value.map(f => f.file!)))
    const success = res.filter(r => r.ok)
    const failed = res.filter(r => !r.ok)
    if (success.length > 0) {
      BIOS.$message.success(`${success.length} 个文件成功导入`)
    }
    if (failed.length > 0) {
      BIOS.$message.error(`${failed.length} 个文件导入失败`)
      errors.value = res.map(({ ok, message }) => ({ ok, message }))
    }
    fileList.value = []
  } catch (reason) {
    errors.value = [{ ok: false, message: String(reason) }]
  }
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
  <pre v-if="errors.length > 0">{{ errors }}</pre>
</template>
