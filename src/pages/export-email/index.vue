<!--
  Export PDF to Email Page:
  Receives active filter params via onLoad() URL query, validates email with computed(), and submits via API.
-->
<template>
  <view class="page">
    <view class="card">
      <text class="field-label">Email Address</text>
      <!-- v-model creates two-way binding between the <input> text and the reactive "email" ref -->
      <input
        v-model="email"
        class="email-input"
        type="text"
        placeholder="name@example.com"
        placeholder-class="email-placeholder"
      />
      <view
        class="send-btn"
        :class="{ 'send-btn--disabled': !isValidEmail || isSending }"
        @click="handleSend"
      >
        <text class="send-btn-text">{{ isSending ? "Sending..." : "Send" }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import {
  requestEmailExport,
  type TransactionCategory,
  type WalletType,
} from "../../data/transactions";

const email = ref("");
const isSending = ref(false);
const wallet = ref<WalletType>("main");
const startDate = ref("");
const endDate = ref("");
const category = ref<TransactionCategory>("All");

// onLoad receives route query params passed from uni.navigateTo({ url: ... })
onLoad((options) => {
  if (options?.wallet === "reward") wallet.value = "reward";
  if (typeof options?.startDate === "string") startDate.value = options.startDate;
  if (typeof options?.endDate === "string") endDate.value = options.endDate;
  if (typeof options?.category === "string") {
    category.value = decodeURIComponent(options.category) as TransactionCategory;
  }
});

// computed() re-evaluates automatically whenever email.value changes
const isValidEmail = computed(() => {
  const val = email.value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
});

async function handleSend() {
  if (isSending.value) return;
  if (!isValidEmail.value) {
    uni.showToast({
      title: "Enter a valid email address",
      icon: "none",
    });
    return;
  }
  isSending.value = true;
  try {
    const res = await requestEmailExport({
      email: email.value.trim(),
      wallet: wallet.value,
      startDate: startDate.value,
      endDate: endDate.value,
      category: category.value,
    });
    uni.showToast({
      title: res.message,
      icon: "success",
    });
    setTimeout(() => {
      uni.navigateBack();
    }, 1000);
  } catch (err) {
    uni.showToast({
      title: err instanceof Error ? err.message : "Failed to send PDF",
      icon: "none",
    });
  } finally {
    isSending.value = false;
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background-color: #f5f7f5;
}

.card {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.03);
}

.field-label {
  display: block;
  font-size: 28rpx;
  color: #6b7280;
  margin-bottom: 20rpx;
}

.email-input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  border-radius: 14rpx;
  background-color: #f3f4f6;
  font-size: 30rpx;
  color: #111827;
  margin-bottom: 36rpx;
}

.email-placeholder {
  color: #9ca3af;
}

.send-btn {
  width: 100%;
  height: 88rpx;
  border-radius: 14rpx;
  background-color: #76b82a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn--disabled {
  background-color: #cde3af;
}

.send-btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}
</style>
