<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { entries, fromPairs } from 'lodash'
import { NCard, NScrollbar, NCollapse, NCollapseItem, NTabs, NTabPane } from 'naive-ui'
import ViewItem from './bricks/view-item.vue'
import { getEditorComputers } from './use'

const props = withDefaults(defineProps<{
  shown: boolean
  config: any
  width?: number
}>(), { width: 320 })
const emit = defineEmits(['update'])

const form = ref()
const computers = computed(() => (props.config ? getEditorComputers(props.config) : {}))
// 基于计算函数字典构建表单，通过执行计算函数获取表单初始值
watch(computers, fs => (form.value = fromPairs(entries(fs).map(([k, f]) => [k, f()]))))

const update = () => {
  entries(computers.value).forEach(([k, f]) => {
    form.value[k] = f()
  })
  emit('update')
}

const style = computed(() => {
  return {
    width: `${props.width}px`,
  }
})
</script>

<template>
  <n-card v-if="shown && config" embedded :content-style="{ padding: '16px' }" :style="style">
    <n-scrollbar>
      <n-collapse :default-expanded-names="[config.sections[0].title]" style="height: 400px; overflow: auto">
        <n-collapse-item v-for="section in config.sections" :key="section.title" :title="section.title"
          :name="section.title">
          <!-- tabs layout -->
          <n-tabs v-if="section.layout === 'tabs'" type="line" animated :default-value="section.tabs[0].name">
            <n-tab-pane v-for="td in section.tabs" :key="td.name" :name="td.name" :tab="td.name">
              <template v-if="td.view.type === 'list'">
                <ViewItem class="mb-2" v-for="d in td.view.items" :key="d.title" v-model:value="form[d.ref]" :data="d"
                  @update:oviz="update" />
              </template>
            </n-tab-pane>
          </n-tabs>

          <div v-else-if="section.layout === 'single-page'">
            <div v-if="section.view.type === 'list'" class="flex flex-col space-y-2">
              <ViewItem v-for="(d, i) in section.view.items" :key="i" v-model:value="form[d.ref]" :data="d"
                @update:oviz="update" />
            </div>
          </div>
        </n-collapse-item>
      </n-collapse>
    </n-scrollbar>
  </n-card>
</template>

<style scoped>
.editor-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
</style>
