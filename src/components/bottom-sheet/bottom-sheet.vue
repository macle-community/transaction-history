<!--
  Reusable BottomSheet modal container:
  - Tapping the dark backdrop emits "close"; "@click.stop" on .sheet-panel prevents inner clicks from bubbling up.
  - <slot /> renders default body content; <slot name="actions" /> renders footer buttons when provided.
-->
<template>
  <view
    class="sheet-mask"
    :style="{ zIndex }"
    @click="emit('close')"
  >
    <view class="sheet-panel" @click.stop>
      <view v-if="showHandle" class="sheet-handle" />
      <text v-if="title" class="sheet-title">{{ title }}</text>
      <slot />
      <view v-if="$slots.actions" class="sheet-actions">
        <slot name="actions" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
// multipleSlots: true is required by miniapp runtimes when a component defines more than one <slot>
defineOptions({
  options: {
    multipleSlots: true,
  },
});

withDefaults(
  defineProps<{
    /** Title rendered centered above the content */
    title?: string;
    /** Show the drag handle bar at the top of the panel */
    showHandle?: boolean;
    /** Stacking order; increase for sheets layered above other sheets */
    zIndex?: number;
  }>(),
  {
    title: "",
    showHandle: true,
    zIndex: 999,
  },
);

const emit = defineEmits<{
  (e: "close"): void;
}>();
</script>

<style scoped>
.sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  animation: sheetFadeIn 0.2s ease-out;
}

.sheet-panel {
  background-color: var(--bg-card);
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  padding: 20rpx 32rpx 44rpx;
  animation: sheetSlideUp 0.26s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes sheetFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes sheetSlideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.sheet-handle {
  width: 72rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background-color: #d1d5db;
  margin: 0 auto 24rpx;
}

.sheet-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-strong);
  margin-bottom: 32rpx;
}

.sheet-actions {
  display: flex;
  align-items: center;
  gap: 20rpx;
}
</style>
