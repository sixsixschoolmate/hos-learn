<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import { useProcessStore } from './store'
import { InputSampleList } from '../input-sample-list'

const inst = useInstRef("inst", InputSampleList)
const store = useProcessStore()

const validate = async () => {
  try { await inst.value.validate() }
  catch (e) { return Promise.reject(`第 2 步未就绪: ${e}`) }
  console.info('store.files', store.files.length)
  return Promise.resolve(true)
}

defineExpose({ validate })
</script>

<template>
  <InputSampleList ref="inst" v-model:files="store.files" :feeds="store.feeds"
    :volume-tree-options="store.volumeTreeOptions" />
</template>
