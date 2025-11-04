<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { PipelineBaseEditor } from '@bios/ui/models'
import { pipelineApi, dataTagApi } from '@/api'

const record = ref<BPipelineUpload>({} as BPipelineUpload)
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create('PIPELINE')

const el = ref()
const save = async () => {
  if (!(await el.value!.validate())) return
  record.value.type = 10 // 全局流程模板
  const res = await BIOS.await(() => pipelineApi.create(record.value))
  BIOS.$message.success('创建成功')
  BIOS.open({ name: '/pipelines/[pk].edit', params: { pk: res.id }, hash: '#steps' }, true)
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <PipelineBaseEditor ref="el" mode="create" v-model:record="record" :tag-options="tags ?? []" />
  </BrSubmitCard>
</template>
