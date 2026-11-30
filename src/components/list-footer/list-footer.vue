<!-- Pagination footer: shows loaded/total count and either "Loading more...", a "Load more" button, or completion text -->
<template>
  <view class="list-footer">
    <text class="footer-count">
      Showing {{ loaded }} of {{ total }}
    </text>
    <text v-if="loadingMore" class="footer-text">Loading more...</text>
    <view v-else-if="hasMore" class="load-more-btn" @click="emit('load-more')">
      <text class="load-more-text">
        Load more ({{ Math.max(0, total - loaded) }} remaining)
      </text>
    </view>
    <text v-else class="footer-text">All transactions loaded</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  /** Number of items currently loaded */
  loaded: number;
  /** Total number of items available */
  total: number;
  loadingMore: boolean;
  hasMore: boolean;
}>();

const emit = defineEmits<{
  (e: "load-more"): void;
}>();
</script>

<style scoped>
.list-footer {
  padding: 24rpx 0 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.footer-count {
  font-size: 22rpx;
  color: var(--text-muted);
}

.footer-text {
  font-size: 24rpx;
  color: var(--text-faint);
}

.load-more-btn {
  padding: 14rpx 36rpx;
  border-radius: 999rpx;
  background-color: var(--bg-card);
  border: 2rpx solid var(--border-color);
}

.load-more-text {
  font-size: 26rpx;
  color: var(--brand-primary-dark);
  font-weight: 600;
}
</style>
