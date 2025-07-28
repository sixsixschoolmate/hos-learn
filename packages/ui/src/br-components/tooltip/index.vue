<script setup lang="ts">
import { computed } from 'vue'
import { isEmpty } from 'lodash'
import { NTooltip } from 'naive-ui'
import type { TooltipProps } from 'naive-ui'
import { css } from '@bios/utils'

interface Props {
    content?: string
    width?: number
    nprops?: TooltipProps
}

const props = withDefaults(defineProps<Props>(), { width: 500 })
const style = computed(() => ({ maxWidth: css.px(props.width) }))
</script>

<template>
    <n-tooltip v-bind="nprops" :disabled="isEmpty(content)">
        <template #trigger>
            <slot></slot>
        </template>
        <slot name="content">
            <div :style="style" v-html="content"></div>
        </slot>
    </n-tooltip>
</template>
