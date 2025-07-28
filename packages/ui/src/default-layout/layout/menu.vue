<script setup lang="ts">
import { useRouter } from 'vue-router'
import { computed, ref } from 'vue'
import { NLayoutSider, NCard, NDivider } from 'naive-ui'
import { useLocalStorage } from '@vueuse/core'

import { css } from '@bios/utils'
import { BrMenu } from '../../br-components/menu'
import type { BrMenuOption } from '../../br-components/menu'
import { useBreadcrumbStore } from '../breadcrumb'
import { useDefaultLayoutStore, defaultLayoutConf as DLC } from '.'

defineProps<{
    menuOptions: BrMenuOption[]
    logoPath: string
    title?: string
    titleStyle?: StyleData
    cardStyle?: StyleData
}>()

const layoutStore = useDefaultLayoutStore()
const breadcrumbStore = useBreadcrumbStore()

const showTitle = ref(!layoutStore.isSiderCollapsed)

const setCollapsed = (v: boolean) => {
    if (v) {
        showTitle.value = false
        setTimeout(() => (layoutStore.isSiderCollapsed = true), 1)
    } else {
        layoutStore.isSiderCollapsed = false
        setTimeout(() => (showTitle.value = true), 250)
    }
}

const styled = computed<StyleDataSet>(() => ({
    logoWrapper: {
        width: css.px(DLC.MENU_COLLAPSED_WIDTH - 8),
        height: css.px(DLC.MENU_COLLAPSED_WIDTH - 8),
        marginLeft: '2px',
    },
    titleWrapper: {
        width: layoutStore.isSiderCollapsed ? 0 : css.px(DLC.MENU_EXPANDED_WIDTH - DLC.MENU_COLLAPSED_WIDTH),
        height: css.px(DLC.MENU_COLLAPSED_WIDTH),
        opacity: layoutStore.isSiderCollapsed ? 0 : 1,
    },
}))

const router = useRouter()
const clickSiteLogo = () => router.push('/')

const expandedKeys = useLocalStorage('main-menu.expanded-keys', [])
</script>

<template>
    <n-layout-sider position="absolute" collapse-mode="width" :collapsed-width="DLC.MENU_COLLAPSED_WIDTH"
        :width="DLC.MENU_EXPANDED_WIDTH" :collapsed="layoutStore.isSiderCollapsed" show-trigger
        @collapse="setCollapsed(true)" @expand="setCollapsed(false)" :native-scrollbar="false">
        <n-card content-style="padding:0" header-style="padding: 0" class="min-h-screen rounded-none"
            :style="cardStyle">
            <template #header>
                <div class="fx-l cursor-pointer" :style="{ height: css.px(DLC.MENU_HEADER_HEIGHT) }"
                    @click="clickSiteLogo">
                    <img :src="logoPath" :style="styled.logoWrapper" />
                    <div v-show="showTitle" :style="styled.titleWrapper" class="fx-l duration-300 p-2">
                        <slot name="title">
                            <span class="text-18px text-center leading-24px" :style="titleStyle">
                                {{ title }}
                            </span>
                        </slot>
                    </div>
                </div>
                <n-divider :style="{ marginTop: 0, marginBottom: 0 }" />
            </template>
            <BrMenu :menu-options="menuOptions" :active-key="breadcrumbStore.key"
                v-model:expanded-keys="expandedKeys" :collapsed="layoutStore.isSiderCollapsed" />
        </n-card>
    </n-layout-sider>
</template>

<style lang="scss" scoped>
/* 侧边栏折叠按钮 */
.n-layout-sider:deep(.n-layout-toggle-button) {
    /* 按钮置于底部 */
    top: 97%;
    right: 50%;
    width: 32px;
    height: 32px;

    /* 按钮置于顶部 */
    // $size: 20px;
    // top: 56px;
    // right: 0;
    // width: $size;
    // height: $size;
    // border-radius: 0;
    // opacity: 0.5;
}
</style>
