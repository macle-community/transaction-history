<!-- Top-bar Main / Reward tab switcher using Vue's v-model ("modelValue" + "update:modelValue") -->
<template>
  <view class="wallet-tabs">
    <view
      class="wallet-tab"
      :class="{ 'wallet-tab--active': modelValue === 'main' }"
      @click="emit('update:modelValue', 'main')"
    >
      <text
        class="wallet-tab-text"
        :class="{ 'wallet-tab-text--active': modelValue === 'main' }"
      >
        Main
      </text>
    </view>
    <view
      class="wallet-tab"
      :class="{ 'wallet-tab--active': modelValue === 'reward' }"
      @click="emit('update:modelValue', 'reward')"
    >
      <text
        class="wallet-tab-text"
        :class="{ 'wallet-tab-text--active': modelValue === 'reward' }"
      >
        Reward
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
