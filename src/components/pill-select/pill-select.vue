<!--
  Reusable grid selector:
  Implements Vue's v-model contract ("modelValue" prop + "update:modelValue" event)
  so parents can bind to it with ":model-value" and "@update:model-value".
-->
<template>
  <view
    class="pill-group"
    :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }"
  >
    <view
      v-for="option in options"
      :key="option.value"
      class="pill"
      :class="{ 'pill--active': option.value === modelValue }"
      @click="emit('update:modelValue', option.value)"
    >
      <text
        class="pill-text"
        :class="{ 'pill-text--active': option.value === modelValue }"
      >
        {{ option.label }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
export interface PillOption {
  label: string;
  value: string;
}

withDefaults(
  defineProps<{
    options: PillOption[];
    modelValue: string;
    /** Number of columns in the grid (1–3) */
    columns?: number;
  }>(),
  {
    columns: 2,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();
</script>

<style scoped>
.pill-group {
  display: grid;
  gap: 14rpx;
}

.pill {
  min-height: 82rpx;
  padding: 12rpx 10rpx;
  border-radius: 12rpx;
  background-color: var(--bg-field);
  border: 2rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.pill--active {
  background-color: var(--brand-primary-light);
  border-color: var(--brand-primary);
}

.pill-text {
  font-size: 24rpx;
  color: var(--text-primary);
  line-height: 1.3;
}

.pill-text--active {
  color: var(--brand-primary-dark);
  font-weight: 600;
}
</style>
