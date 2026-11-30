<!-- Export bottom sheet: lets the user choose Image or PDF export and emits "confirm" with the selected mode -->
<template>
  <view>
    <bottom-sheet title="Select" @close="emit('close')">
    <view class="export-list">
      <view class="export-option" @click="mode = 'image'">
        <view class="export-left">
          <view class="export-badge export-badge--blue">
            <text class="export-badge-text">IMG</text>
          </view>
          <text class="export-label">Export Image to phone</text>
        </view>
        <view class="radio" :class="{ 'radio--checked': mode === 'image' }">
          <text v-if="mode === 'image'" class="radio-tick">✓</text>
        </view>
      </view>

      <view class="export-option" @click="mode = 'pdf'">
        <view class="export-left">
          <view class="export-badge export-badge--red">
            <text class="export-badge-text">PDF</text>
          </view>
          <text class="export-label">Export PDF to Email</text>
        </view>
        <view class="radio" :class="{ 'radio--checked': mode === 'pdf' }">
          <text v-if="mode === 'pdf'" class="radio-tick">✓</text>
        </view>
      </view>
    </view>

    <template #actions>
      <view class="sheet-actions">
        <view class="btn-outline" @click="emit('close')">
          <text class="btn-outline-text">Cancel</text>
        </view>
        <view class="btn-primary" @click="emit('confirm', mode)">
          <text class="btn-primary-text">Confirm</text>
        </view>
      </view>
    </template>
  </bottom-sheet>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import BottomSheet from "@/components/bottom-sheet/bottom-sheet.vue";

export type ExportMode = "image" | "pdf";

const props = withDefaults(
  defineProps<{
    visible?: boolean;
    initialMode?: ExportMode;
  }>(),
  {
    visible: false,
    initialMode: "image",
  },
);

const emit = defineEmits<{
  (e: "confirm", mode: ExportMode): void;
  (e: "close"): void;
}>();

const mode = ref<ExportMode>(props.initialMode);
watch(
  () => props.visible,
  (val) => {
    if (val) mode.value = props.initialMode;
  },
);
</script>

<style scoped>
.export-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 36rpx;
}

.export-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 16rpx;
  border-radius: 14rpx;
  background-color: #f9fafb;
}

.export-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.export-badge {
  width: 60rpx;
  height: 60rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.export-badge--blue {
  background-color: #e0f2fe;
}

.export-badge--red {
  background-color: #fee2e2;
}

.export-badge-text {
  font-size: 20rpx;
  font-weight: 700;
  color: var(--text-primary);
}

.export-label {
  font-size: 28rpx;
  color: var(--text-strong);
  font-weight: 500;
}

.radio {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio--checked {
  background-color: var(--brand-primary);
  border-color: var(--brand-primary);
}

.radio-tick {
  font-size: 24rpx;
  color: var(--text-on-brand);
  font-weight: 700;
}

.sheet-actions {
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 12rpx;
}

.btn-outline {
  flex: 1;
  height: 84rpx;
  margin-right: 20rpx;
  border-radius: 14rpx;
  border: 2rpx solid var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-outline-text {
  font-size: 30rpx;
  color: var(--brand-primary);
  font-weight: 600;
}

.btn-primary {
  flex: 1;
  height: 84rpx;
  border-radius: 14rpx;
  background-color: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary-text {
  font-size: 30rpx;
  color: var(--text-on-brand);
  font-weight: 600;
}
</style>
