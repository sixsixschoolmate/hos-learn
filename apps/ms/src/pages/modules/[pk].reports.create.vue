<script lang="ts">
const setNavi = (obj?: BModule) => BIOS.navi.edit('MODULE', obj, ['新建报告模板'])
setNavi()
</script>

<script setup lang="ts">
import { useRoutePk } from '@bios/request/use'
import { BrSubmitCard } from '@bios/ui-br'
import { ReportTemplateCreateForm } from '@bios/ui/models'
import { moduleApi, reportTemplateApi } from '@/api'
import { useInstRef } from '@bios/utils/vue'

const MODULE_ID = useRoutePk()
const { data: moduleRef } = useRequest(() => moduleApi.retrieve(MODULE_ID, { fields: 'id,name' }).then(setNavi))

const dataRef = ref<any>({ module: MODULE_ID })
const formInstRef = useInstRef('formInstRef', ReportTemplateCreateForm)
const save = async () => {
  if (await formInstRef.value.validate()) {
    await BIOS.await(() => reportTemplateApi.create(dataRef.value))
    BIOS.$message.success('创建成功')
    BIOS.open({ name: '/modules/[pk]', params: { pk: MODULE_ID }, hash: '#reports' }, true)
  }
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ReportTemplateCreateForm ref="formInstRef" v-model:record="dataRef" :module="moduleRef" />
  </BrSubmitCard>
</template>
