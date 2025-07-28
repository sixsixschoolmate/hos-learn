<script setup lang="ts">
/**
 * route.meta 可使用以下配置项：
 * - `noContentBodyPadding`
 * - `contentScrollingDisabled`
 */

import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { NLayout, NLayoutHeader, NLayoutContent, NCard } from 'naive-ui'
import { css } from "@bios/utils"
import { useDefaultLayoutStore, defaultLayoutConf as dlc } from './store'

import MainHeader from './header.vue'
import MainMenu from './menu.vue'

const route = useRoute()
const store = useDefaultLayoutStore()

defineProps<{
    mainMenuOptions: any
}>()

const rightStyle = computed<StyleData>(() => ({
    marginLeft: css.px(dlc.NAVI_MARGIN_LEFT + store.siderWidth),
    marginRight: css.px(dlc.NAVI_MARGIN_RIGHT),
    transition: 'margin-left 250ms',
}))

const headerStyle = computed<StyleData>(() => ({
    width: store.topboxWidth,
    height: css.px(dlc.NAVI_HEIGHT),
    marginTop: css.px((dlc.MENU_HEADER_HEIGHT - dlc.NAVI_HEIGHT) / 2),
    transition: 'width 250ms',
    position: 'fixed',
    top: 0,
}))

const contentStyle: StyleData = { marginTop: css.px(dlc.MENU_HEADER_HEIGHT) }

const contentBodyStyle: StyleData = {
    height: css.mcalc('100vh', dlc.MENU_HEADER_HEIGHT),
    overflowY: route.meta.contentScrollingDisabled ? 'hidden' : 'auto',
}

const cardContentStyle: StyleData = {
    padding: css.px(dlc.CONTENT_PADDING),
    height: route.meta.contentScrollingDisabled ? '100%' : 'auto'
}
</script>

<template>
    <n-layout has-sider>
        <div class="h-screen fixed" style="position: fixed">
            <slot name="menu">
                <!-- The 'menu' slot is empty! -->
                <MainMenu v-bind="mainMenuOptions"></MainMenu>
            </slot>
        </div>
        <n-layout :style="rightStyle">
            <n-layout-header>
                <div :style="headerStyle">
                    <slot name="header">
                        <MainHeader></MainHeader>
                    </slot>
                </div>
            </n-layout-header>
            <n-layout-content :style="contentStyle">
                <div v-if="route.meta.noContentBodyPadding" :style="contentBodyStyle">
                    <router-view />
                </div>
                <n-card v-else :content-style="cardContentStyle" :style="contentBodyStyle">
                    <router-view />
                </n-card>
            </n-layout-content>
        </n-layout>
    </n-layout>
</template>
