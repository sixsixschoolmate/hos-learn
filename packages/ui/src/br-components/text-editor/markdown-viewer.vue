<script setup lang="ts">
// import hljs from 'highlight.js'
import he from 'he'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import markedKatex from 'marked-katex-extension'
import { nextTick, onMounted, ref } from 'vue'
// import useThemeStore from '../../store/theme'

marked.use(markedKatex())
const html = ref('')

// 扩展 MarkedOptions 类型
declare module 'marked' {
  interface MarkedOptions {
    highlight?: (code: string, language: string) => string;
  }
}

const props = withDefaults(defineProps<{ text?: string }>(), { text: "" })
const emit = defineEmits<{ (e: 'ready'): void; }>()

// 语法高亮
// const themeStore = useThemeStore()
// const themeClass = computed(() => (!themeStore.dark ? 'hljs-atom-one-light' : 'hljs-atom-one-dark'))
const themeClass = "hljs-atom-one-light"

onMounted(() => {
  import('highlight.js').then(({ default: hljs }) => {
    marked.setOptions({
      highlight: (code: string, language: string) => {
        let result: string | null = null
        if (language && hljs.getLanguage(language)) {
          try {
            result = hljs.highlight(code, { language, ignoreIllegals: true }).value
          } catch (_) { }
        }
        if (result === null) {
          result = he.encode(code) as string
        }
        result = `<pre class="hljs " style="padding: 12px; border-radius: 4px;"><code>${result}</code></pre>`
        return result
      },
    })
    const res = marked(props.text) as string
    html.value = DOMPurify.sanitize(res)
    nextTick(() => emit('ready'))
  })
})
</script>

<template>
  <div v-if="!text"></div>
  <div v-else :class="`markdown-body ${themeClass}`" v-html="html" style="padding: 4px 8px"></div>
</template>
