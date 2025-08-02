<script lang="ts">
const navi = (obj?: BModule) => BIOS.navi.edit('modules', obj, ['新建镜像'])
navi()
</script>

<script setup lang="ts">
import { useRoutePk } from '@bios/request/use';
import { BrSubmitCard } from '@bios/ui/br';
import { ModuleContainerEditor } from '@bios/ui/models';
import { moduleApi, moduleContainerApi } from '@/api';

const pk = useRoutePk()
const record = ref<any>({ module: pk, source: "biocontainers" })
const { data: module } = useRequest(() => moduleApi.retrieve(pk, { fields: "id,name" }).then(navi))

const el = ref()
const save = async () => {
  if (await el.value?.validate()) {
    await BIOS.await(() => moduleContainerApi.create(record.value))
    BIOS.$message.success('创建成功')
    BIOS.open({ name: "/modules/[pk]", params: { pk }, hash: '#containers' }, true)
  }
}
</script>

<template>
  <BrSubmitCard @submit="save">
    <ModuleContainerEditor ref="el" v-model:record="record" :module="module" />
  </BrSubmitCard>
</template>
