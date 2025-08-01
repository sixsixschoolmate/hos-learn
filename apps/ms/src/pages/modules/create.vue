<script setup lang="ts">
import { moduleApi, dataTagApi } from '@/api'
import { ModuleBaseEditor } from '@bios/ui/models'
import { BrSubmitCard } from '@bios/ui/br'

const record = ref<any>({})
const { data: tags } = useRequest(dataTagApi.list)
window.biosNavi.create(moduleApi.routeKey)

const el = ref()
const save = async () => {
    if (!(await el.value!.validate())) return
    const res = await window.biosBlock(() => moduleApi.create(record.value))
    window.$message.success("创建成功")
    setTimeout(() => window.bios.open(`/${moduleApi.routeKey}/${res.id}/`), 500)
}
</script>

<template>
    <BrSubmitCard @submit="save">
        <ModuleBaseEditor ref="el" v-model:record="record" :tag-options="tags ?? []" />
    </BrSubmitCard>
</template>
