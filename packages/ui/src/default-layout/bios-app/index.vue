<script setup lang="ts">
/** 
 * 使用本组件需要安装的依赖: naive-ui vue3-dnd react-dnd-html5-backend
 */
import { defineComponent, h, nextTick, ref } from 'vue'
import { NConfigProvider, NGlobalStyle, NBackTop, NMessageProvider, useMessage } from 'naive-ui'
import { DndProvider } from 'vue3-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'

import { useThemeStore, biosNavi } from '@bios/ui/default-layout'
import type { BiosConfType } from './type'


const { biosConf } = defineProps<{
    biosConf: BiosConfType
}>()

declare global {
    interface Window {
        /** 表“全局加载等待中”的【响应式变量】 */
        biosLoading: Ref<boolean>
        /** 调用此函数执行异步函数可触发“全局加载等待中”效果 */
        biosBlock: <T>(_1: () => Promise<T>, _2?: { reload?: boolean }) => Promise<T>
        /** 提供设置导航栏数据的工具集 */
        biosNavi: typeof biosNavi
        /** bios-conf 文件提供的配置信息 */
        biosConf: BiosConfType
        /** 重载当前页面 */
        reload: () => void
        /** NaiveUI 提供的消息弹出组件 */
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
biosConf.site = biosConf.site ?? {}
biosConf.site.$target = biosConf.site.alwaysNewPage ? "_blank" : undefined
window.biosConf = biosConf
window.biosNavi = biosNavi
window.biosLoading = ref(false)
watch(window.biosLoading, v => console.log(`window.biosLoading=${v}`))
window.biosBlock = async <T>(coro: () => T | Promise<T>, conf?: { reload?: boolean }) => {
    window.biosLoading.value = true
    try {
        const result = await coro()
        if (conf?.reload) window.reload()
        return result
    } catch (e) {
        throw e
    } finally {
        window.biosLoading.value = false
    }
}
window.reload = () => {
    alive.value = false
    setTimeout(() => nextTick(() => (alive.value = true)), 200)
}

const loading = computed(() => window.biosLoading.value)
</script>

<template>
    <n-config-provider :theme="themeStore.theme" :theme-overrides="themeStore.themeOverrides">
        <n-message-provider>
            <api-message />
        </n-message-provider>
        <dnd-provider :backend="HTML5Backend">
            <router-view v-if="alive" />
            <n-modal :show="loading">
                <div class="w-screen h-screen fx-c">
                    <n-spin :size="80" />
                </div>
            </n-modal>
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

/* 移除 NModal 组件的警告信息 */
.n-modal-scroll-content>div[tabindex='0'] {
    display: none;
}
</style>