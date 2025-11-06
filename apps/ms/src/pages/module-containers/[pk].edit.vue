<template>
  <BrSubmitCard @submit="save">
    <ModuleContainerEditor v-if="imageRef" ref="formInstRef" :record="imageRef" :module="imageRef.module" />
  </BrSubmitCard>
</template>

<script setup lang="ts">
import { useInstRef } from '@bios/utils/vue'
import { useRoutePk } from '@bios/request/use'
import { BrSubmitCard } from '@bios/ui-br'
import { ModuleContainerEditor } from '@bios/ui/models'
import { moduleContainerApi } from '@/api'

setBreadcrumb()

const IMAGE_ID = useRoutePk()
const { data: imageRef } = useRequest(() => moduleContainerApi.retrieve(IMAGE_ID).then(setBreadcrumb))

const formInstRef = useInstRef('formInstRef', ModuleContainerEditor)
const save = async () => {
  if (await formInstRef.value?.validate()) {
    const data = await formInstRef.value.getValidatedData()
    await BIOS.await(() => moduleContainerApi.update(IMAGE_ID, data))
    BIOS.$message.success('更新成功')
    const mid = imageRef.value!.module.id
    BIOS.open({ name: '/modules/[pk].edit', params: { pk: mid }, hash: '#containers' }, true)
  }
}
</script>

<script lang="ts">
const setBreadcrumb = (image?: BModuleContainer) => {
  const name = image ? `镜像 ${image.name}` : '----'
  BIOS.navi.edit('MODULE', image?.module, [name])
  return image
}
</script>
