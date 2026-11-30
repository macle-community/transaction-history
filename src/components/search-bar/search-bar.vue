<!-- Search input with clear ("✕") button and an optional removable active-filter chip -->
<template>
  <view class="search-row">
    <view class="search-box">
      <text class="search-icon">🔍</text>
      <input
        v-model="query"
        class="search-input"
        type="text"
        placeholder="Search name, type, or ID"
        placeholder-class="search-placeholder"
      />
      <text v-if="query" class="search-clear" @click="query = ''">✕</text>
    </view>
    <view v-if="filterLabel" class="filter-chip" @click="emit('clear-filter')">
      <text class="filter-chip-text">{{ filterLabel }} ✕</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  /** Current search query (v-model) */
  modelValue: string;
  /** Label of the active filter chip; hide the chip when empty */
  filterLabel?: string | null;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "clear-filter"): void;
}>();

const query = computed({
  get: () => props.modelValue,
  set: (value: string) => emit("update:modelValue", value),
});
</script>

<style scoped>
.search-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.search-box {
  flex: 1;
  height: 74rpx;
  padding: 0 22rpx;
  border-radius: 16rpx;
  background-color: var(--bg-card);
  border: 2rpx solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.search-icon {
  font-size: 26rpx;
  color: var(--text-faint);
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: var(--text-strong);
}

.search-placeholder {
  color: var(--text-faint);
}

.search-clear {
  font-size: 26rpx;
  color: var(--text-faint);
  padding: 8rpx;
}

.filter-chip {
  padding: 16rpx 20rpx;
  border-radius: 16rpx;
  background-color: var(--brand-primary-light);
  border: 2rpx solid var(--brand-primary);
}

.filter-chip-text {
  font-size: 24rpx;
  color: #558b1a;
  font-weight: 600;
}
</style>
