import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { darkTheme, lightTheme, type GlobalThemeOverrides } from 'naive-ui'

const lightThemeOverrides: GlobalThemeOverrides = {
  common: { primaryColor: '#7e72f2' },
}

const darkThemeOverrides: GlobalThemeOverrides = {
  common: { primaryColor: '#7e72f2' },
}

export const useThemeStore = defineStore('theme', () => {
  const dark = ref(false)
  const theme = computed(() => (dark.value ? darkTheme : lightTheme))
  const themeOverrides = computed(() => (dark.value ? darkThemeOverrides : lightThemeOverrides))

  const switchTheme = () => (dark.value = !dark.value)
  const monacoTheme = computed(() => (dark.value ? 'vs-dark' : 'vs'))

  return { dark, theme, themeOverrides, monacoTheme, switchTheme }
})

export type ThemeStoreType = ReturnType<typeof useThemeStore>
