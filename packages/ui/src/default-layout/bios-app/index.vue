<script setup lang="ts">
//@ts-ignore
import { DndProvider } from 'vue3-dnd'
import { defineComponent, h } from 'vue'
import { NConfigProvider, NGlobalStyle, NBackTop, NMessageProvider, useMessage } from 'naive-ui'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useThemeStore } from '@bios/ui/default-layout'
import { registerVueChartLoaders } from '@bios/charts/vue-charts'
import type { BiosConfType } from './type'
import { useBiosData } from './init'

const { biosCustomData } = defineProps<{ biosCustomData: BiosConfType }>()
const ApiMessage = defineComponent({
  render: () => h('div'),
  mounted() { BIOS.$message = useMessage() },
})
const themeStore = useThemeStore()
const { alive, loading } = useBiosData(biosCustomData)

registerVueChartLoaders()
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