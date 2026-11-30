<!-- Gradient summary banner showing Pay, Income, and Total ETB amounts passed in via props -->
<template>
  <view class="summary-card">
    <view class="summary-col">
      <text class="summary-label">Pay (ETB)</text>
      <text class="summary-value">{{ formatMoney(pay) }}</text>
    </view>
    <view class="summary-divider" />
    <view class="summary-col">
      <text class="summary-label">Income (ETB)</text>
      <text class="summary-value">{{ formatMoney(income) }}</text>
    </view>
    <view class="summary-divider" />
    <view class="summary-col">
      <text class="summary-label">Total (ETB)</text>
      <text class="summary-value">{{ formatMoney(total) }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { formatMoney } from "@/data/transactions";

defineProps<{
  pay: number;
  income: number;
  total: number;
}>();
</script>

<style scoped>
.summary-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, var(--brand-gradient-start) 0%, var(--brand-gradient-end) 100%);
  box-shadow: 0 8rpx 20rpx rgba(100, 163, 32, 0.18);
  margin-bottom: 22rpx;
}

.summary-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0 8rpx;
}

.summary-divider {
  width: 2rpx;
  height: 56rpx;
  background-color: rgba(255, 255, 255, 0.25);
}

.summary-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 8rpx;
}

.summary-value {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-on-brand);
}
</style>
