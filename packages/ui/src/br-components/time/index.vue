<script setup lang="ts">
import { isNil } from 'lodash'
import { computed } from 'vue'
import { useDateNow, formatSpanMilliseconds } from '@bios/utils/date'

interface Props {
    value?: number | null
    format?: string // date
    span?: boolean
    start?: number | null
    end?: number | null
    timeZone?: string
}
const props = withDefaults(defineProps<Props>(), { format: 'yy-MM-dd HH:mm' })

const now = props.span ? useDateNow() : null
const spanStr = computed(() => {
    if (!props.span) return '--'
    if (!isNil(props.value)) return formatSpanMilliseconds(props.value)
    if (isNil(props.start)) return '--'
    if (isNil(props.end)) return formatSpanMilliseconds(now!.value - props.start)
    return formatSpanMilliseconds(props.end - props.start)
})

const fmt = (msecs: number) =>
    new Date(msecs)
        .toLocaleString('zh-CN', {
            timeZone: 'Asia/Shanghai',
            year: '2-digit',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        })
        .replace(/\//g, '-')
</script>

<template>
    <span v-if="span">{{ spanStr }}</span>
    <span v-else-if="value">{{ fmt(value) }}</span>
    <span v-else>--</span>
</template>
