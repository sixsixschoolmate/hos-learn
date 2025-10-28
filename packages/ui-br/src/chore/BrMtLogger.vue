<template>
  <div class="terminal">
    <div class="terminal-header">
      <div class="button close"></div>
      <div class="button minimize"></div>
      <div class="button maximize"></div>
      <div>{{ title }}</div>
    </div>
    <div class="terminal-body">
      <slot></slot>
      <!-- <span class="cursor"></span> -->
    </div>
  </div>
</template>

<script setup lang="ts">
// import { NLog, LogProps } from 'naive-ui'
defineProps<{ title?: string }>()
</script>

<style lang="css" scoped>
body {
  background-color: #000;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  margin: 0;
  font-family: 'Roboto Mono', monospace;
}

.terminal {
  width: 80%;
  max-width: 800px;
  background-color: #000;
  color: #fff;
  border-radius: 8px;
  /* box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5); */
  overflow: hidden;
}

.terminal-header {
  background-color: #333;
  height: 30px;
  display: flex;
  align-items: center;
  padding: 0 10px;
}

.button {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
}

.button.close {
  background-color: #ff605c;
}

.button.minimize {
  background-color: #ffbd44;
}

.button.maximize {
  background-color: #00ca4e;
}

.terminal-body {
  padding: 10px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
}

.cursor {
  display: inline-block;
  width: 10px;
  height: 18px;
  background-color: #fff;
  animation: blink 1s infinite;
}

@keyframes blink {

  0%,
  50% {
    opacity: 1;
  }

  51%,
  100% {
    opacity: 0;
  }
}
</style>
