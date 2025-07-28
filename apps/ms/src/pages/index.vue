<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useCounterStore } from '@/store/test';

const store = useCounterStore()
const { count, name, doubleCount } = storeToRefs(store)

import { css } from '@bios/utils'

css.px
</script>

<template>
    <!-- <HelloWorld msg="xxx"></HelloWorld> -->
    <div>{{ name }}: {{ count }}, {{ doubleCount }}</div>
    <div>
        <n-button @click="store.increment">increment</n-button>
    </div>
</template>
