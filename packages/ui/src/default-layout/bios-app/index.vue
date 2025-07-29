<script setup lang="ts">
/** 
 * 使用本组件需要安装的依赖: naive-ui vue3-dnd react-dnd-html5-backend
 */
import { defineComponent, h, nextTick, ref } from 'vue'
import { NConfigProvider, NGlobalStyle, NBackTop, NMessageProvider, useMessage } from 'naive-ui'
//@ts-ignore
import { DndProvider } from 'vue3-dnd'
//@ts-ignore
import { HTML5Backend } from 'react-dnd-html5-backend'

import { useThemeStore } from '@bios/ui/default-layout'
import type { BiosConfType } from './type'


const { biosConf } = defineProps<{
    biosConf: BiosConfType
}>()

declare global {
    interface Window {
        biosConf: BiosConfType
        reload: () => void
        $message: import('naive-ui').MessageApi
    }
}
const ApiMessage = defineComponent({
    render: () => h('div'),
    mounted() {
        window.$message = useMessage()
    },
})

const alive = ref(true)
const themeStore = useThemeStore()

biosConf.ui = biosConf.ui ?? {}
window.biosConf = biosConf
window.reload = () => {
    alive.value = false
    setTimeout(() => nextTick(() => (alive.value = true)), 200)
}
</script>

<template>
    <n-config-provider :theme="themeStore.theme" :theme-overrides="themeStore.themeOverrides">
        <n-message-provider>
            <api-message />
        </n-message-provider>
        <dnd-provider :backend="HTML5Backend">
            <router-view v-if="alive" />
        </dnd-provider>
        <n-back-top :right="20" :bottom="20" />
        <n-global-style />
    </n-config-provider>
</template>

<style>
.n-cascader-menu .n-cascader-submenu.n-cascader-submenu--virtual {
    width: auto;
    max-width: 600px;
}
</style>