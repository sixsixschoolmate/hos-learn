<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { ChartInputAdapterBaseEditor } from '@bios/ui/models'
import { chartInputAdapterApi, dataTagApi } from '@/api'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create('CHART_INPUT_ADAPTER')

const el = ref()
const save = async () => {
  if (!(await el.value!.validate())) return
  const res = await BIOS.await(() => chartInputAdapterApi.create(record.value))
  BIOS.$message.success("创建成功")
  BIOS.open({ name: '/chart-input-adapters/[pk].edit', params: { pk: res.id }, hash: '#code' }, true)
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ChartInputAdapterBaseEditor ref="el" mode="create" v-model:record="record" :tag-options="tags ?? []" />
  </BrSubmitCard>
</template>
