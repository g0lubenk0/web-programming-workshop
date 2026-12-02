<script setup>

defineProps({
  modelValue: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <input
    class="search"
    :value="modelValue"
    placeholder="Поиск по имени"
    @input="emit('update:modelValue', $event.target.value)"
  >
</template>

<style scoped>
.search {
  width: 100%;
  padding: 8px;
  margin-bottom: 12px;
  box-sizing: border-box;
}
</style>
