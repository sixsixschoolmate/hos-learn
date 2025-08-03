<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NModal, NCard, NInput, type UploadFileInfo } from 'naive-ui'
import { BrUploadOrInputFile } from '@bios/ui-br'
import { type FileTreeNode } from '@bios/ui-br/src/input/types'

const props = withDefaults(defineProps<{
  filekeys: Array<{ filekey: string; multiple: boolean }>; disabled?: boolean
  getFiles: (path: (string | { source: string; depth: number })[]) => Promise<{ success: boolean; data: FileTreeNode }[]>
}>(), {
  disabled: false

})
const emit = defineEmits(['success'])

const isShowModal = ref(false)
const isUploading = ref(false)

const name = ref('')
const files = ref<SRecord<UploadFileInfo[]>>({})

const updateData = async () => {
  isUploading.value = true
  if (!name.value) {
    BIOS.$message.error('数据集名称不能为空')
    isUploading.value = false
    return
  }
  let arr: string[] = []
  props.filekeys.forEach(v => {
    if (!files.value[v.filekey] || files.value[v.filekey].length === 0) arr.push(v.filekey)
  })
  if (arr.length > 0) {
    BIOS.$message.error(`${arr.join(',')}未上传文件`)
    isUploading.value = false
    return
  }

  try {
    const data = { name: name.value, datasets: [] as any[] }
    const filePromises = props.filekeys.map(async v => {
      const promises = files.value[v.filekey].map(nf => nf.file?.text())
      const result = await Promise.all(promises)
      data.datasets.push({ filekey: v.filekey, files: result })
    })
    await Promise.all(filePromises)

    name.value = ''
    files.value = {}
    isShowModal.value = false
    emit('success', data)
  } catch (reason) {
    BIOS.$message.error(reason as string)
  } finally {
    isUploading.value = false
  }
}
</script>
<template>
  <div>
    <n-button :disabled="disabled" @click="() => (isShowModal = true)">
      <i-ic-outline-upload />
      自定义数据集
    </n-button>
    <n-modal class="w-600px" v-model:show="isShowModal" closable>
      <n-card title="上传数据集">
        <div class="fy-l gap-2">
          <div class="fx-l sx-2 w-full">
            <div class="w-100px">数据集名称</div>
            <n-input class="flex-1" v-model:value="name" placeholder="请输入数据集名称" />
          </div>

          <template v-for="{ filekey, multiple } in filekeys" :key="filekey">
            <div class="fx-l sx-2 w-full">
              <div class="w-100px">{{ filekey }}</div>
              <div class="flex-1">
                <BrUploadOrInputFile v-model="files[filekey]" :multiple="multiple" :allow-input="false"
                  :get-files="getFiles" />
              </div>
            </div>
          </template>
        </div>
        <div class="w-full fy-c mt-4">
          <n-button type="primary" size="large" :disabled="isUploading" @click="updateData">提交</n-button>
        </div>
      </n-card>
    </n-modal>
  </div>
</template>
