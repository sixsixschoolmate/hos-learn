<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { ChartComponentBaseEditor } from '@bios/ui/models'
import { chartComponentApi, dataTagApi } from '@/api'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create('CHART_COMPONENT')

const el = ref()
const save = async () => {
  if (!(await el.value!.validate())) return
  const res = await BIOS.await(() => chartComponentApi.create(record.value))
  BIOS.$message.success("创建成功")
  BIOS.open({ name: '/chart-components/[pk].edit', params: { pk: res.id }, hash: '#script' }, true)
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ChartComponentBaseEditor ref="el" mode="create" v-model:record="record" :tag-options="tags ?? []" />
  </BrSubmitCard>
</template>
