<script setup lang="ts">
import { moduleApi, dataTagApi } from '@/api'
import { ModuleBaseEditor } from '@bios/ui/models'
import { BrSubmitCard } from '@bios/ui/br'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
BIOS.navi.create(moduleApi.routeKey)

const el = ref()
const save = async () => {
    if (!(await el.value!.validate())) return
    const res = await BIOS.await(() => moduleApi.create(record.value))
    BIOS.$message.success("创建成功")
    setTimeout(() => BIOS.open(`/${moduleApi.routeKey}/${res.id}/`), 500)
}
</script>

<template>
    <BrSubmitCard @submit="save">
        <ModuleBaseEditor ref="el" v-model:record="record" :tag-options="tags ?? []" />
    </BrSubmitCard>
</template>
