<template>
  <BrSubmitCard @submit="save">
    <ReportTemplateCreateForm ref="formInstRef" v-model:record="dataRef" :module="moduleRef" />
  </BrSubmitCard>
</template>

<script setup lang="ts">
import { BrSubmitCard } from '@bios/ui-br'
import { ReportTemplateCreateForm } from '@bios/ui/models'
import { getRouteQueryParam } from '@bios/utils'
import { raiseUnless } from '@bios/utils/exjs'
import { useInstRef } from '@bios/utils/vue'

import { moduleApi, reportTemplateApi } from '@/api'

setNavi()

const moduleId = getQueryModuleId()
raiseUnless(moduleId, '缺少 module 查询参数')

const { data: moduleRef } = useRequest(() => moduleApi.retrieve(moduleId!, { fields: 'id,name' }).then(setNavi))

const router = useRouter()
const dataRef = ref<any>({ module: moduleId })
const formInstRef = useInstRef('formInstRef', ReportTemplateCreateForm)
const save = async () => {
  if (await formInstRef.value.validate()) {
    await BIOS.await(() => reportTemplateApi.create(dataRef.value))
    BIOS.$message.success('创建成功')
    setTimeout(router.back, 500)
  }
}
</script>

<script lang="ts">
const setNavi = (obj?: BModule) => BIOS.navi.edit('MODULE', obj, ['新建报告模板'])
const getQueryModuleId = () => {
  const moduleIdStr = getRouteQueryParam('module')
  return moduleIdStr ? parseInt(moduleIdStr, 10) : undefined
}
</script>
