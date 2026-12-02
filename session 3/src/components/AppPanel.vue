<script setup>

</script>

<template>
  <div class="panel">
    <div class="panel-header">
      <slot name="header">Без названия</slot>
    </div>

    <div class="panel-body">
      <slot />
    </div>

    <div v-if="$slots.footer" class="panel-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.panel {
  margin-bottom: 16px;
  border: 1px solid #ccd;
  border-radius: 10px;
  overflow: hidden;
}

.panel-header {
  padding: 10px 16px;
  background: #eef3f1;
  font-weight: bold;
}

.panel-body {
  padding: 16px;
}

.panel-footer {
  padding: 10px 16px;
  border-top: 1px solid #e2e6ef;
  color: #4a5f69;
  font-size: 0.9rem;
}
</style>
