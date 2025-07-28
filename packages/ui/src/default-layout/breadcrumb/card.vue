<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import { useBreadcrumbStore } from './store'

const router = useRouter()
const store = useBreadcrumbStore()

const goto = (route: RouteLocationRaw) => router.push(route)
</script>

<template>
    <div class="fx-l ml-2">
        <template v-for="(d, i) in store.items" :key="i">
            <div v-if="d">
                <n-button v-if="d.route" text @click="goto(d.route)">{{ d.title }}</n-button>
                <span v-else class="select-none text-gray-400">{{ d.title }}</span>
                <span v-if="i < store.items.length - 1" class="px-2">/</span>
            </div>
            <div v-else>[Error]</div>
        </template>
        <n-spin v-show="store.loading" class="w-16px h-16px ml-2" />
    </div>
</template>
