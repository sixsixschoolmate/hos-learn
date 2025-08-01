<script setup lang="ts">
BIOS.navi.create('moduleimages')
import { moduleApi, moduleContainerApi } from '@/api';
import { raiseUnless } from '@bios/utils/exjs';
import { useRouteQueryPk } from '@bios/utils/vue';
import { ModuleContainerEditor } from '@bios/ui/models';
import { BrSubmitCard } from '@bios/ui/br';

const { pk: moduleId, ok, error } = useRouteQueryPk('module')
raiseUnless(ok, error)

const record = ref<any>({ module: moduleId, source: "biocontainers" })
const { data: module } = useRequest(() => moduleApi.retrieve(moduleId, { fields: "id,name" }))

const el = ref()
const save = async () => {
  if (await el.value?.validate()) {
    await BIOS.await(() => moduleContainerApi.create(record.value))
    BIOS.$message.success('创建成功')
    setTimeout(() => BIOS.open(`/modules/${moduleId}/#containers`), 500)
  }
}
</script>

<template>
  <div v-if="!ok">{{ error }}</div>
  <BrSubmitCard v-else @submit="save">
    <ModuleContainerEditor ref="el" v-model:record="record" :module="module" />
  </BrSubmitCard>
</template>
