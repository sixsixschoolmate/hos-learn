<script setup lang="ts">
import { type UploadFileInfo } from 'naive-ui'

const props = defineProps<{
  title: string
  /** 组件将调用此方法完成异步上传 */
  upload: (_1: string | File) => Promise<{ path: string }>
}>()

const emit = defineEmits<{
  /** 上传完成时调用 */
  (e: 'finished', value: { success: boolean; path?: string }): void;
}>()

const fileList = ref<UploadFileInfo[]>([])
const fileUrl = ref('')
const isUploaded = ref(true)
const isUploading = ref(false)

const beforeUpload = () => {
  fileList.value = []
  return true
}

const updateFileList = () => {
  isUploaded.value = fileList.value.length > 0
  fileUrl.value = ''
}

const updateFileUrl = () => {
  isUploaded.value = fileUrl.value === ''
  fileList.value = []
}

const updateLogo = async () => {
  isUploading.value = true
  let file: any
  if (isUploaded.value && fileList.value.length > 0) file = fileList.value[0].file!
  else if (!isUploaded.value && fileUrl?.value.length > 0) file = fileUrl.value
  else {
    window.$message.error('请先上传文件')
    isUploading.value = false
    return
  }
  try {
    const res = await window.biosBlock(() => props.upload(file))
    emit("finished", { success: true, ...res })
  } catch (reason) {
    emit("finished", { success: false })
  } finally {
    isUploading.value = false
  }
}
</script>

<template>
  <n-card>
    <template #header>{{ title }}</template>
    <n-upload v-model:file-list="fileList" accept=".png,.jpg,.jpeg,.webp" @before-upload="beforeUpload"
      @update:file-list="updateFileList">
      <n-upload-dragger>
        <div style="margin-bottom: 12px">
          <i-clarity-upload-line class="w-64px h-64px" />
        </div>
        <n-text style="font-size: 16px">点击或者拖动文件到该区域来上传</n-text>
      </n-upload-dragger>
    </n-upload>
    <n-input v-model:value="fileUrl" placeholder="或输入图片地址" class="mt-2" @update:value="updateFileUrl" />
    <div class="w-full fy-c mt-4">
      <n-button type="primary" size="large" :disabled="isUploading" @click="updateLogo">提交</n-button>
    </div>
  </n-card>
</template>
