<script lang="ts">
const setNavi = (module?: BModule) => BIOS.navi.edit('MODULE', module, ['新建镜像'])
</script>

<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import { useRoutePk } from '@bios/request/use'
import { BrSubmitCard } from '@bios/ui-br'
import { ModuleContainerEditor } from '@bios/ui/models'
import { moduleApi, moduleContainerApi } from '@/api'

setNavi()
const MODULE_ID = useRoutePk()
const imageRef = ref<any>({ module: MODULE_ID, source: 'biocontainers' })
const { data: moduleRef } = useRequest(() => moduleApi.retrieve(MODULE_ID, { fields: 'id,name' }).then(setNavi))

const editorInstRef = useInstRef('editorInstRef', ModuleContainerEditor)
const save = async () => {
  if (await editorInstRef.value?.validate()) {
    await BIOS.await(() => moduleContainerApi.create(imageRef.value))
    BIOS.$message.success('创建成功')
    BIOS.open({ name: '/modules/[pk]', params: { pk: MODULE_ID }, hash: '#containers' }, true)
  }
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ModuleContainerEditor ref="editorInstRef" v-model:record="imageRef" :module="moduleRef" />
  </BrSubmitCard>
</template>
