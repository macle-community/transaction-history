<template>
  <view class="wallet-tabs">
    <view
      v-for="tab in TABS"
      :key="tab.value"
      class="wallet-tab"
      :class="{ 'wallet-tab--active': tab.value === modelValue }"
      @click="emit('update:modelValue', tab.value)"
    >
      <text
        class="wallet-tab-text"
        :class="{ 'wallet-tab-text--active': tab.value === modelValue }"
      >
        {{ tab.label }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { WalletType } from "@/data/transactions";

defineProps<{
  modelValue: WalletType;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: WalletType): void;
}>();

const TABS: { label: string; value: WalletType }[] = [
  { label: "Main", value: "main" },
  { label: "Reward", value: "reward" },
];
</script>

<style scoped>
.wallet-tabs {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.wallet-tab {
  padding: 12rpx 36rpx;
  border-radius: 999rpx;
  background-color: var(--bg-card);
  border: 2rpx solid var(--border-color);
}

.wallet-tab--active {
  background-color: var(--brand-primary);
  border-color: var(--brand-primary);
}

.wallet-tab-text {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--text-secondary);
}

.wallet-tab-text--active {
  color: var(--text-on-brand);
  font-weight: 600;
}
</style>
