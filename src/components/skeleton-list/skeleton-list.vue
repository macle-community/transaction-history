<!-- Loading placeholder card: renders "rows" skeleton items using v-for="n in rows" -->
<template>
  <view class="skeleton-card">
    <view v-for="n in rows" :key="n" class="skeleton-row">
      <view class="skeleton-circle" />
      <view class="skeleton-lines">
        <view class="skeleton-line skeleton-line--lg" />
        <view class="skeleton-line skeleton-line--sm" />
      </view>
      <view class="skeleton-line skeleton-line--amt" />
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    rows?: number;
  }>(),
  {
    rows: 5,
  },
);
</script>

<style scoped>
.skeleton-card {
  background-color: var(--bg-card);
  border-radius: 20rpx;
  padding: 16rpx 28rpx;
}

.skeleton-row {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 2rpx solid var(--bg-row-border);
}

.skeleton-circle {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background-color: #edf1ed;
  margin-right: 22rpx;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.skeleton-line {
  height: 24rpx;
  border-radius: 8rpx;
  background-color: #edf1ed;
}

.skeleton-line--lg {
  width: 55%;
}

.skeleton-line--sm {
  width: 75%;
  height: 18rpx;
}

.skeleton-line--amt {
  width: 110rpx;
  height: 28rpx;
}
</style>
