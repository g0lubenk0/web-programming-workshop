<script setup>
import { computed } from 'vue'

import { RATING_MAX } from '../constants'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  readonly: { type: Boolean, default: true },
  size: { type: String, default: '1.2em' },
  showValue: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

const value = computed({
  get: () => Number(props.modelValue) || 0,
  set: (next) => emit('update:modelValue', Number(next)),
})
</script>

<template>
  <div class="rating" :class="readonly ? 'rating--readonly' : 'rating--editable'">
    <q-rating
      v-model="value"
      class="rating-stars"
      :max="RATING_MAX"
      :size="size"
      :readonly="readonly"
      icon="star_border"
      icon-selected="star"
      color="grey-5"
      color-selected="amber-8"
      :aria-label="`Рейтинг ${value} из ${RATING_MAX}`"
    />

    <span v-if="showValue" class="rating-value">
      {{ value }} / {{ RATING_MAX }}
    </span>
  </div>
</template>

<style scoped>
.rating {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.rating-value {
  font-size: 13px;
  color: #757575;
  white-space: nowrap;
}

.body--dark .rating-value {
  color: #bdbdbd;
}

.rating--editable .rating-stars {
  cursor: pointer;
}
</style>
