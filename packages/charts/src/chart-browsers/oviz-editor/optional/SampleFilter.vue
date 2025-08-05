<template>
  <div>
    <NButton class="w-full" size="small" type="primary" @click="toggleCardVisible">{{ title }}</NButton>
    <n-modal v-model:show="isCardVisible">
      <NCard :title="title" closable @close="toggleCardVisible" class="w-[80%] min-w-500px">
        <n-scrollbar>
          <div class="max-h-60vh flex flex-wrap">
            <n-tag
              v-for="d in samples"
              :key="d.sampleId"
              size="small"
              round
              checkable
              v-model:checked="checked[d.sampleId]"
              mr="2"
              mb="2"
            >
              {{ d.sampleId }}
            </n-tag>
          </div>
        </n-scrollbar>
        <template #footer>
          <div class="fx-c justify-between">
            <div class="space-x-2">
              <n-button type="warning" @click="selectAll">Select All</n-button>
              <n-button type="warning" @click="diselectAll">Diselect All</n-button>
            </div>
            <div class="space-x-2">
              <n-button type="error" @click="cancel">Cancel</n-button>
              <n-button type="primary" @click="submit">Submit</n-button>
            </div>
          </div>
        </template>
      </NCard>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { fromPairs } from 'lodash'
import { reactive, ref } from 'vue'

const props = defineProps<{
  title: string
  samples: {
    sampleId: string
    show: boolean
  }[]
  callback: (samples: any) => void
}>()

const isCardVisible = ref(false)
const toggleCardVisible = () => {
  isCardVisible.value = !isCardVisible.value
}

const checked = reactive(fromPairs(props.samples.map(d => [d.sampleId, d.show ?? false])))
const selectAll = () => props.samples.forEach(d => (checked[d.sampleId] = true))
const diselectAll = () => props.samples.forEach(d => (checked[d.sampleId] = false))
const cancel = () => (isCardVisible.value = false)
const submit = () => {
  isCardVisible.value = false
  const samples = [...props.samples]
  samples.map(d => (d.show = checked[d.sampleId]))
  props.callback(samples)
}
</script>
