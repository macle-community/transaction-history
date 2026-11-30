// Entry point required by uni-app: creates and returns the Vue 3 app instance
import { createSSRApp } from "vue";
import App from "./App.vue";

export function createApp() {
  const app = createSSRApp(App);
  return {
    app,
  };
}
