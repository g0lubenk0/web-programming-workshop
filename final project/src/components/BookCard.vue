<script setup>
import BookStatusChip from './BookStatusChip.vue'
import RatingStars from './RatingStars.vue'

const props = defineProps({
  book: { type: Object, required: true },

  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['open'])

function open() {
  emit('open', props.book)
}
</script>

<template>
  <q-card class="book-card" flat bordered @click="open">
    <q-card-section class="q-pb-xs">
      <div class="book-title">{{ book.title }}</div>
      <div class="text-caption text-grey-7">{{ book.author }}</div>
    </q-card-section>

    <q-card-section class="q-py-xs">
      <div class="row items-center q-gutter-xs">
        <q-chip dense square color="grey-3" text-color="grey-9" :label="book.genre" />
        <span class="text-caption text-grey-7">{{ book.year }}</span>
        <span class="text-caption text-grey-5">·</span>
        <span class="text-caption text-grey-7">{{ book.pages }} стр.</span>
      </div>
    </q-card-section>

    <q-card-section class="q-py-xs">
      <BookStatusChip :book="book" show-due />
    </q-card-section>

    <q-card-actions class="q-pt-none">
      <RatingStars :model-value="Number(book.rating) || 0" size="1.05em" show-value />
      <q-space />
      <q-btn
        flat
        dense
        color="primary"
        icon-right="arrow_forward"
        label="Открыть"
        no-caps
        @click.stop="open"
      />
    </q-card-actions>
  </q-card>
</template>

<style scoped>
.book-card {
  border-radius: 8px;
  height: 100%;
  cursor: pointer;
  transition: box-shadow 0.15s ease, border-color 0.15s ease;
}

.book-card:hover {
  border-color: var(--q-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.book-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}
</style>
