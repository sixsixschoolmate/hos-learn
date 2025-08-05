<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { ChartBaseEditor } from '@bios/ui/models'
import { chartApi, dataTagApi } from '@/api'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create('CHART')

const el = ref()
const save = async () => {
  if (!(await el.value!.validate())) return
  const res = await BIOS.await(() => chartApi.create(record.value))
  BIOS.$message.success("创建成功")
  BIOS.open({ name: "/charts/[pk]", params: { pk: res.id } }, true)
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ChartBaseEditor ref="el" v-model:record="record" :tag-options="tags ?? []" />
  </BrSubmitCard>
</template>
