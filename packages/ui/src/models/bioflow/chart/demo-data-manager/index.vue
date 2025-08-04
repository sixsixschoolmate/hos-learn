<script setup lang="ts">
import { truncate } from 'lodash'
import { BrMovableListItem, BrTooltip } from '@bios/ui-br'
import { getRandomString } from '@bios/utils/random'
import { diffObjects, isValidJsVariableName } from '@bios/utils/exjs'
import FileDetailButton from './file-detail-button.vue'

const LABEL_WIDTH = 120

const props = defineProps<{ chart: BChart; showFileModal?: boolean }>()
const emit = defineEmits<{ (e: "update:show-file-modal", _1: boolean): void }>()

const items = ref(cloneDeep(props.chart.demodata))
// watch(items, () => emit('update:value', items.value), { deep: true })
const fileKeyQueryDict = computed(() => Object.fromEntries(props.chart.filekeys.map(x => [x.filekey, x])))

// 数据集列表的移动
const moveItem = (fromIndex: number, toIndex: number) => {
  if (fromIndex === 0 && fromIndex - 1 === toIndex) return
  if (fromIndex === items.value.length && fromIndex + 1 === toIndex) return
  const item = items.value[fromIndex]
  items.value.splice(fromIndex, 1)
  items.value.splice(toIndex, 0, item)
}
const removeItem = (index: number) => { items.value.splice(index, 1) }
const createItem = () => {
  const newd = {
    name: 'random_' + getRandomString(),
    datasets: props.chart.filekeys.map(fd => ({ filekey: fd.filekey, files: [] }))
  } as BDemoDataItem
  items.value.push(newd)
}

// 文件的增删查改
const updateFile = (dsIndex: number, fkIndex: number, fileIndex: number, content: string) => {
  items.value[dsIndex].datasets[fkIndex].files[fileIndex] = content
}
const appendFile = (dsIndex: number, fkIndex: number, content: string) => {
  items.value[dsIndex].datasets[fkIndex].files.push(content)
}
const removeFile = (dsIndex: number, fkIndex: number, fileIndex: number) => {
  items.value[dsIndex].datasets[fkIndex].files.splice(fileIndex, 1)
}

// 数据验证
const formRefs = ref<any[]>([])
const formRules = {
  name: {
    required: true,
    validator: (_: any, value: string) => {
      if (!value) {
        BIOS.$message.error('数据集名称不能为空')
        return false
      }
      if (!isValidJsVariableName(value)) {
        BIOS.$message.error('数据集名称必须是合法的变量名')
        return false
      }
    },
  }
}
const getValidatedData = async () => {
  try { await Promise.all(formRefs.value.map(ff => ff.validate())) }
  catch (e) { return Promise.reject(e) }
  // 自定义验证
  const alert = (msg: string) => {
    BIOS.$message.error(`[0xc9bb] ${msg}`, { duration: 5000, closable: true })
    return Promise.reject()
  }
  for (let i = 0; i < items.value.length; i++) {
    const ix = items.value[i];
    for (let j = 0; j < ix.datasets.length; j++) {
      const jx = ix.datasets[j];
      const fd = fileKeyQueryDict.value[jx.filekey]
      if (fd.required && jx.files.length === 0) {
        return alert(`[0xc9bb] 数据集 "${ix.name}" 的接口 "${jx.filekey}" 必须至少包含一个文件`)
      }
      if (!fd.multiple && jx.files.length > 1) {
        return alert(`[0xc9bb] 数据集 "${ix.name}" 的接口 "${jx.filekey}" 只能包含一个文件`)
      }
    }
  }
  return diffObjects({ demodata: props.chart.demodata }, { demodata: items.value })
}
defineExpose({ getValidatedData })

</script>

<template>
  <div class="w-full">
    <template v-for="(item, index) in items" :key="item.uuid">
      <BrMovableListItem :index="index" :order-input="true" :move-card="moveItem">
        <template #left-toolbox>
          <n-button size="small" text type="warning" @click="() => removeItem(index)">
            <i-material-symbols-delete-outline-rounded />
          </n-button>
        </template>
        <n-card embedded bordered class="rounded-8px">
          <n-form :ref="el => formRefs[index] = el" :model="item" :rules="formRules" :show-feedback="false"
            label-placement="left" class="fl-y sy-1">
            <n-form-item label="数据集名称" path="name" required :label-width="LABEL_WIDTH" class="w-full">
              <n-input v-model:value="item.name" placeholder="" style="width: 300px;" class="flex-1" />
            </n-form-item>
            <template v-for="(ds, di) in item.datasets" :key="ds.filekey">
              <n-form-item :label="ds.filekey" :label-width="LABEL_WIDTH"
                :required="fileKeyQueryDict[ds.filekey].required" class="w-full">
                <template v-for="(f, fi) in ds.files" :key="`${index}-${di}-${fi}`">
                  <FileDetailButton :show-modal="showFileModal" :content="f"
                    :accept="fileKeyQueryDict[ds.filekey].accept" class="mr-1"
                    @update="s => updateFile(index, di, fi, s)"
                    @update:show-modal="v => emit('update:show-file-modal', v)">
                    <template #default="{ show }">
                      <n-tag closable class="w-150px fx-b text-gray-4 cursor-pointer" @click="show"
                        @close="removeFile(index, di, fi)">
                        <BrTooltip content="点击修改文件内容">
                          <span>{{ truncate(f, { length: 10 }) }} ({{ f.length }})</span>
                        </BrTooltip>
                      </n-tag>
                    </template>
                  </FileDetailButton>
                </template>
                <template v-if="ds.files.length === 0 || fileKeyQueryDict[ds.filekey].multiple">
                  <FileDetailButton :accept="fileKeyQueryDict[ds.filekey].accept"
                    @update="s => appendFile(index, di, s)" />
                </template>
              </n-form-item>
            </template>
          </n-form>
        </n-card>
      </BrMovableListItem>
    </template>
    <n-button size="small" type="default" class="w-full h-40px" @click="createItem">
      <i-material-symbols-add /> <span>新建数据集</span>
    </n-button>
  </div>
</template>
