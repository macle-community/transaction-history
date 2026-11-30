<!-- Grouped transaction list: loops over month groups and their items, emitting "select" with the clicked item ID -->
<template>
  <view class="groups-wrap">
    <view v-for="group in groups" :key="group.monthKey" class="month-card">
      <view class="month-header">
        <text class="month-title">{{ group.monthLabel }}</text>
        <text class="month-count">{{ group.items.length }} items</text>
      </view>

      <view
        v-for="(item, idx) in group.items"
        :key="item.id"
        class="tx-row"
        :class="{ 'tx-row--border': idx < group.items.length - 1 }"
        @click="emit('select', item.id)"
      >
        <view class="tx-icon" :style="{ backgroundColor: styleFor(item.category).bg }">
          <text class="tx-icon-text" :style="{ color: styleFor(item.category).color }">
            {{ styleFor(item.category).icon }}
          </text>
        </view>

        <view class="tx-info">
          <text class="tx-title">{{ item.title }}</text>
          <text class="tx-meta">
            {{ item.counterparty }} · {{ formatShortDateTime(item.dateTime) }}
          </text>
        </view>

        <view class="tx-amount-col">
          <text
            class="tx-amount"
            :class="item.amount > 0 ? 'tx-amount--income' : 'tx-amount--pay'"
          >
            {{ formatMoney(item.amount, true) }}
          </text>
          <text class="tx-currency">ETB</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import {
  CATEGORY_STYLE,
  formatMoney,
  formatShortDateTime,
  type TransactionGroup,
  type TransactionItem,
} from "@/data/transactions";

defineProps<{
  groups: TransactionGroup[];
}>();

const emit = defineEmits<{
  (e: "select", id: string): void;
}>();

function styleFor(category: TransactionItem["category"]) {
  return CATEGORY_STYLE[category] || CATEGORY_STYLE.Other;
}
</script>

<style scoped>
.groups-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.month-card {
  background-color: var(--bg-card);
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.month-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 28rpx;
  background-color: var(--bg-subtle);
  border-bottom: 2rpx solid var(--border-subtle);
}

.month-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-strong);
}

.month-count {
  font-size: 24rpx;
  color: var(--text-muted);
}

.tx-row {
  display: flex;
  align-items: center;
  padding: 24rpx 28rpx;
  background-color: var(--bg-card);
}

.tx-row--border {
  border-bottom: 2rpx solid var(--bg-row-border);
}

.tx-icon {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 22rpx;
  flex-shrink: 0;
}

.tx-icon-text {
  font-size: 34rpx;
  font-weight: 700;
}

.tx-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-right: 16rpx;
}

.tx-title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--text-strong);
}

.tx-meta {
  font-size: 24rpx;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tx-amount-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
  gap: 6rpx;
}

.tx-amount {
  font-size: 30rpx;
  font-weight: 700;
}

.tx-amount--pay {
  color: var(--text-strong);
}

.tx-amount--income {
  color: var(--brand-primary-dark);
}

.tx-currency {
  font-size: 22rpx;
  color: var(--text-muted);
}
</style>
