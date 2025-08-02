<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { defineComponent, h, nextTick, ref } from 'vue'
import { NConfigProvider, NGlobalStyle, NBackTop, NMessageProvider, useMessage } from 'naive-ui'
import { DndProvider } from 'vue3-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useThemeStore, BiosNaviUtils } from '@bios/ui/default-layout'
import type { BiosConfType } from './type'

const router = useRouter()

const { biosCustomData } = defineProps<{
    biosCustomData: BiosConfType
}>()

declare global {
    const BIOS: {
        open: (url: string | RouteLocationRaw, timeout?: boolean | number) => void
        /** 调用此函数执行异步函数可触发“全局加载等待中”效果 */
        await: <T>(_1: () => Promise<T>, _2?: { reload?: boolean; }) => Promise<T>
        /** 表“全局加载等待中”的【响应式变量】 */
        loading: Ref<boolean>
        /** 重载当前页面 */
        reload: () => void
        /** 提供设置导航栏数据的工具集 */
        navi: typeof BiosNaviUtils
        $message: import('naive-ui').MessageApi
    } & BiosConfType

    interface Window {
        BIOS: typeof BIOS
    }
}
const ApiMessage = defineComponent({
    render: () => h('div'),
    mounted() {
        BIOS.$message = useMessage()
    },
})

const alive = ref(true)
const themeStore = useThemeStore()

biosCustomData.ui = biosCustomData.ui ?? {}
biosCustomData.site = biosCustomData.site ?? {}

window.BIOS = {
    loading: ref(false),
    ...biosCustomData,
    navi: BiosNaviUtils,
    $message: null as any,
    reload: () => {
        alive.value = false
        setTimeout(() => nextTick(() => (alive.value = true)), 200)
    },
    open: (url, timeout?) => {
        if (timeout === undefined) router.push(url)
        else if (timeout === true) setTimeout(() => router.push(url), 500)
        else if (typeof timeout === 'number') setTimeout(() => router.push(url), timeout)
    },
    await: async <T>(task: () => T | Promise<T>, conf?: { reload?: boolean }) => {
        BIOS.loading.value = true
        try {
            const result = await task()
            if (conf?.reload) BIOS.reload()
            return result
        } catch (e) {
            throw e
        } finally {
            BIOS.loading.value = false
        }
    }
}

const loading = computed(() => BIOS.loading.value)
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