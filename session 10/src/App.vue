<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'

import { useUiStore } from './stores/ui'

const ui = useUiStore()

// Сохранённый выбор (включая auto) применяется сразу при открытии приложения.
onMounted(() => ui.applyTheme())
</script>
