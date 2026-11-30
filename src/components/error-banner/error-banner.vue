<!-- Reusable error banner displaying an error message and a Retry button -->
<template>
  <view class="error-banner">
    <view class="error-text-wrap">
      <text class="error-title">{{ title }}</text>
      <text class="error-desc">{{ message }}</text>
    </view>
    <view class="retry-btn" @click="emit('retry')">
      <text class="retry-btn-text">Retry</text>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    message: string;
  }>(),
  {
    title: "Could not load transactions",
  },
);

const emit = defineEmits<{
  (e: "retry"): void;
}>();
</script>

<style scoped>
.error-banner {
  background-color: var(--danger-bg);
  border: 2rpx solid var(--danger-border);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.error-text-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.error-title {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--danger-text);
}

.error-desc {
  font-size: 22rpx;
  color: var(--danger-text-light);
}

.retry-btn {
  padding: 12rpx 24rpx;
  border-radius: 12rpx;
  background-color: var(--danger);
}

.retry-btn-text {
  font-size: 24rpx;
  color: var(--text-on-brand);
  font-weight: 600;
}
</style>
