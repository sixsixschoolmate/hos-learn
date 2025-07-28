<script setup lang="ts">
import { NCard } from 'naive-ui'
import { css } from '@bios/utils'
import { defaultLayoutConf as dlc } from './store'

import { UserButton } from '../user'
import { BreadcrumbCard } from '../breadcrumb'

const themeOverrides = { borderRadius: '2px' }
const style: StyleDataSet = {
    card: {
        height: css.px(dlc.NAVI_HEIGHT),
        boxShadow: '1px 1px 2px var(--n-border-color)',
    },
    cardContent: {
        padding: '0 1rem 0 4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    divider: { height: css.px(dlc.NAVI_HEIGHT) },
}
</script>

<template>
    <n-card :content-style="style.cardContent" :theme-overrides="themeOverrides" :style="style.card">
        <div class="fx-l space-x-2">
            <BreadcrumbCard></BreadcrumbCard>
        </div>
        <div class="flex items-center space-x-4">
            <UserButton></UserButton>
        </div>
    </n-card>
</template>
