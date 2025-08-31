<script lang="ts">
import { DndProvider } from 'vue3-dnd'
import { defineComponent, h } from 'vue'
import { NConfigProvider, NGlobalStyle, NBackTop, NMessageProvider, useMessage } from 'naive-ui'
import { HTML5Backend } from 'react-dnd-html5-backend'

import { registerVueChartLoaders } from '@bios/charts/vue-charts'
import { getTeleport, registerCustomNodes } from '@bios/ui/models'
import { useThemeStore } from '@bios/ui/default-layout'
</script>

<script setup lang="ts">
import { useBiosSetup } from './bios-setup'
import biosCustomData from './bios-confd'

const ApiMessage = defineComponent({
  render: () => h('div'),
  mounted() { BIOS.$message = useMessage() },
})
const themeStore = useThemeStore()
const { alive, loading } = useBiosSetup(biosCustomData)

registerVueChartLoaders()
registerCustomNodes()
const TeleportContainer = getTeleport()
</script>

<template>
  <n-config-provider :theme="themeStore.theme" :theme-overrides="themeStore.themeOverrides">
    <n-message-provider>
      <api-message />
    </n-message-provider>
    <dnd-provider :backend="HTML5Backend">
      <TeleportContainer />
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
