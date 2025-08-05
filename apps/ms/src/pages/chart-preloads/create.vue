<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { ChartPreloadBaseEditor } from '@bios/ui/models'
import { chartPreloadApi, dataTagApi } from '@/api'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create('CHART_PRELOAD')

const el = ref()
const save = async () => {
  if (!(await el.value!.validate())) return
  const res = await BIOS.await(() => chartPreloadApi.create(record.value))
  BIOS.$message.success("创建成功")
  BIOS.open({ name: "/chart-preloads/[pk]", params: { pk: res.id } }, true)
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ChartPreloadBaseEditor ref="el" mode="create" v-model:record="record" :tag-options="tags ?? []" />
  </BrSubmitCard>
</template>
