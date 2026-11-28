<script setup lang="ts">
import { onLaunch } from "@dcloudio/uni-app";

onLaunch(() => {
  console.log("Transaction History MiniApp launched");
});
</script>

<style>
page {
  background-color: #f5f7f5;
  color: #1a241a;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 28rpx;
  box-sizing: border-box;
}

view,
text,
input,
button {
  box-sizing: border-box;
}

button::after {
  border: none;
}
</style>
