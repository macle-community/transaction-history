<!--
  Transaction Detail Page:
  Reads the "id" query param in onLoad() and renders a receipt view with copy & invoice actions.
-->
<template>
  <view class="page">
    <!-- v-if / v-else-if / v-else renders mutually exclusive loading, error, or receipt states -->
    <view v-if="isLoading" class="loading-card">
      <text class="loading-text">Loading transaction...</text>
    </view>

    <view v-else-if="errorMessage" class="error-card">
      <text class="error-title">Could not load transaction</text>
      <text class="error-desc">{{ errorMessage }}</text>
      <view class="retry-btn" @click="loadDetail">
        <text class="retry-btn-text">Retry</text>
      </view>
    </view>

    <view v-else-if="tx" class="detail-wrap">
      <!-- Receipt Card -->
      <view class="receipt-card">
        <view class="receipt-hero">
          <view class="hero-icon" :style="{ backgroundColor: categoryStyle.bg }">
            <text class="hero-icon-text" :style="{ color: categoryStyle.color }">
              {{ categoryStyle.icon }}
            </text>
          </view>
          <text class="hero-title">{{ tx.title }}</text>
          <view class="hero-amount-row">
            <text class="hero-amount">{{ formatMoney(tx.amount, true) }}</text>
            <text class="hero-currency">ETB</text>
          </view>
          <view class="status-pill">
            <text class="status-pill-text">{{ tx.status }}</text>
          </view>
        </view>

        <view class="divider" />

        <view class="info-list">
          <view class="info-row">
            <text class="info-label">Transaction Time:</text>
            <text class="info-value">{{ tx.dateTime }}</text>
          </view>

          <view class="info-row" @click="copyTxNo">
            <text class="info-label">Transaction No.</text>
            <view class="copy-wrap">
              <text class="info-value">{{ tx.id }}</text>
              <text class="copy-tag">Copy</text>
            </view>
          </view>

          <view class="info-row">
            <text class="info-label">Transaction Type</text>
            <text class="info-value">{{ tx.category }}</text>
          </view>

          <view class="info-row">
            <text class="info-label">{{ tx.amount > 0 ? "Transaction From" : "Transaction To" }}</text>
            <text class="info-value">{{ tx.counterparty }}</text>
          </view>

          <view class="info-row">
            <text class="info-label">Transaction Amount</text>
            <text class="info-value">{{ formatMoney(tx.amount, true) }} ETB</text>
          </view>

          <view class="info-row">
            <text class="info-label">Transaction Status</text>
            <text class="info-value">{{ tx.status }}</text>
          </view>

          <view class="info-row">
            <text class="info-label">Service Charge</text>
            <text class="info-value">{{ formatMoney(tx.serviceCharge) }} ETB</text>
          </view>
        </view>
      </view>

      <!-- Invoice Action Card -->
      <view class="invoice-card" @click="openInvoice">
        <view class="invoice-left">
          <view class="invoice-icon">
            <text class="invoice-icon-text">🧾</text>
          </view>
          <text class="invoice-text">Click here to get the invoice</text>
        </view>
        <text class="invoice-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import {
  CATEGORY_STYLE,
  fetchTransactionById,
  formatMoney,
  type TransactionItem,
} from "../../data/transactions";

const txId = ref("");
const tx = ref<TransactionItem | undefined>(undefined);
const isLoading = ref(false);
const errorMessage = ref("");

async function loadDetail() {
  if (!txId.value) return;
  isLoading.value = true;
  errorMessage.value = "";
  try {
    tx.value = await fetchTransactionById(txId.value);
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : "Failed to load transaction";
  } finally {
    isLoading.value = false;
  }
}

onLoad((options) => {
  txId.value = typeof options?.id === "string" ? decodeURIComponent(options.id) : "";
  loadDetail();
});

const categoryStyle = computed(() => {
  if (!tx.value) return CATEGORY_STYLE.Other;
  return CATEGORY_STYLE[tx.value.category] || CATEGORY_STYLE.Other;
});

function copyTxNo() {
  if (!tx.value) return;
  uni.setClipboardData({
    data: tx.value.id,
    success: () => {
      uni.showToast({
        title: "Transaction No. copied",
        icon: "success",
      });
    },
  });
}

function openInvoice() {
  if (!tx.value) return;
  uni.showModal({
    title: "Electronic Receipt",
    content: `Receipt for ${tx.value.id} (${formatMoney(tx.value.amount, true)} ETB) is ready.`,
    showCancel: false,
    confirmText: "OK",
    confirmColor: "#76B82A",
  });
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background-color: #f5f7f5;
}

.loading-card,
.error-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 64rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #6b7280;
}

.error-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #991b1b;
}

.error-desc {
  font-size: 24rpx;
  color: #b91c1c;
  margin-bottom: 12rpx;
}

.retry-btn {
  padding: 16rpx 40rpx;
  border-radius: 14rpx;
  background-color: #76b82a;
}

.retry-btn-text {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 600;
}

.detail-wrap {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.receipt-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 40rpx 32rpx 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.receipt-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 32rpx;
}

.hero-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.hero-icon-text {
  font-size: 42rpx;
  font-weight: 700;
}

.hero-title {
  font-size: 28rpx;
  color: #6b7280;
  margin-bottom: 14rpx;
}

.hero-amount-row {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  margin-bottom: 16rpx;
}

.hero-amount {
  font-size: 54rpx;
  font-weight: 700;
  color: #111827;
}

.hero-currency {
  font-size: 26rpx;
  color: #4b5563;
  font-weight: 500;
}

.status-pill {
  padding: 6rpx 22rpx;
  border-radius: 999rpx;
  background-color: #eef7e3;
}

.status-pill-text {
  font-size: 24rpx;
  color: #589d1e;
  font-weight: 600;
}

.divider {
  height: 2rpx;
  background-color: #f1f4f1;
  margin-bottom: 28rpx;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.info-label {
  font-size: 28rpx;
  color: #9ca3af;
}

.info-value {
  font-size: 28rpx;
  color: #111827;
  font-weight: 500;
  text-align: right;
}

.copy-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.copy-tag {
  font-size: 22rpx;
  color: #589d1e;
  background-color: #eef7e3;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.invoice-card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 26rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.invoice-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.invoice-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background-color: #eef7e3;
  display: flex;
  align-items: center;
  justify-content: center;
}

.invoice-icon-text {
  font-size: 28rpx;
}

.invoice-text {
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 500;
}

.invoice-arrow {
  font-size: 38rpx;
  color: #9ca3af;
}
</style>
