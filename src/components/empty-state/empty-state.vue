<!-- Reusable empty-state card with an optional action button ("@click='emit(\"action\")'") -->
<template>
  <view class="empty-card">
    <text class="empty-icon">{{ icon }}</text>
    <text class="empty-title">{{ title }}</text>
    <text class="empty-desc">{{ description }}</text>
    <view v-if="actionText" class="empty-btn" @click="emit('action')">
      <text class="empty-btn-text">{{ actionText }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string;
    title: string;
    description: string;
    /** Text of the optional action button; omit to hide */
    actionText?: string;
  }>(),
  {
    icon: "📄",
    actionText: "",
  },
);

const emit = defineEmits<{
  (e: "action"): void;
}>();
</script>

<style scoped>
.empty-card {
  background-color: var(--bg-card);
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.empty-icon {
  font-size: 64rpx;
  margin-bottom: 16rpx;
}

.empty-title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--text-strong);
  margin-bottom: 8rpx;
}

.empty-desc {
  font-size: 26rpx;
  color: var(--text-muted);
  margin-bottom: 28rpx;
}

.empty-btn {
  padding: 16rpx 40rpx;
  border-radius: 14rpx;
  background-color: var(--brand-primary);
}

.empty-btn-text {
  font-size: 28rpx;
  color: var(--text-on-brand);
  font-weight: 600;
}
</style>
