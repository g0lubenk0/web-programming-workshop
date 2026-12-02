<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  caption: { type: String, default: '' },
  icon: { type: String, default: 'insights' },

  color: { type: String, default: 'primary' },
  bg: { type: String, default: 'blue-1' },
  attention: { type: Boolean, default: false },
})
</script>

<template>
  <q-card flat bordered class="stat-card">
    <q-card-section class="stat-row">
      <q-avatar :color="bg" :text-color="color" size="40px" class="stat-icon">
        <q-icon :name="icon" size="22px" />
      </q-avatar>

      <div class="stat-body">
        <div class="text-caption text-grey-7">{{ label }}</div>
        <div class="stat-value" :class="attention ? 'text-negative' : ''">
          {{ value }}
        </div>
        <div
          v-if="caption"
          class="text-caption"
          :class="attention ? 'text-negative' : 'text-grey-7'"
        >
          {{ caption }}
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<style scoped>
.stat-card {
  border-radius: 8px;
  height: 100%;
}

.stat-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.stat-icon {
  flex: 0 0 auto;
  margin-top: 2px;
}

.stat-body {
  min-width: 0;
}

.stat-value {
  font-size: 26px;
  font-weight: 600;
  line-height: 1.25;
}
</style>
