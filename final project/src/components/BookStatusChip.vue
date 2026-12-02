<script setup>
import { computed } from 'vue'

import { useBookStatus } from '../composables/useBookStatus'

const props = defineProps({
  book: { type: Object, required: true },
  dense: { type: Boolean, default: true },

  showDue: { type: Boolean, default: false },
})

const { statusMeta, dueLabel, isOverdue } = useBookStatus()

const meta = computed(() => statusMeta(props.book))

const showDueText = computed(
  () => props.showDue && props.book.issued && !isOverdue(props.book)
)
</script>

<template>
  <div class="status-wrap">
    <q-chip
      class="book-status"
      :dense="dense"
      square
      :color="meta.color"
      :text-color="meta.textColor"
      :icon="meta.icon"
      :label="meta.label"
    />

    <div
      v-if="showDueText"
      class="due-caption text-caption"
      :class="`text-${meta.textColor}`"
    >
      {{ dueLabel(book) }}
    </div>
  </div>
</template>

<style scoped>
.status-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.due-caption {
  white-space: nowrap;
}
</style>
