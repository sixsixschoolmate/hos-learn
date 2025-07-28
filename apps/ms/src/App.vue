<script setup lang="ts">
const alive = ref(true)
</script>

<template>
  <router-view v-if="alive" />
</template>
