<script setup lang="ts">
// 替代 NCollapseTransition 组件，后者折叠时会卸载内容组件
const props = defineProps<{ show: boolean }>()
const contentInst = ref<HTMLElement>()

onMounted(() => {
  if (props.show && contentInst.value) {
    const el = contentInst.value
    el.style.height = 'auto'
    el.style.opacity = '1'
  }
})

const onEnter = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.setProperty('--collapse-content-height', htmlEl.scrollHeight + 'px')
  htmlEl.style.height = '0'
  htmlEl.style.opacity = '0'
  void htmlEl.offsetHeight // 强制重绘
  htmlEl.style.height = htmlEl.scrollHeight + 'px'
  htmlEl.style.opacity = '1'
}
const onAfterEnter = (el: Element) => {
  (el as HTMLElement).style.height = 'auto'
}
const onLeave = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = htmlEl.scrollHeight + 'px'
  void htmlEl.offsetHeight
  htmlEl.style.height = '0'
  htmlEl.style.opacity = '0'
}
</script>

<template>
  <transition name="br-collapse-transition" @enter="onEnter" @after-enter="onAfterEnter" @leave="onLeave">
    <div v-show="show" ref="contentInst" class="collapse-transition w-full">
      <slot></slot>
    </div>
  </transition>
</template>

<style scoped>
.collapse-transition {
  transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  height: 0;
  opacity: 0;
}

.collapse-transition.enter-active,
.collapse-transition.leave-active {
  transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.collapse-transition.enter-from,
.collapse-transition.leave-to {
  height: 0;
  opacity: 0;
}

.collapse-transition.enter-to,
.collapse-transition.leave-from {
  height: var(--collapse-content-height, auto);
  opacity: 1;
}
</style>