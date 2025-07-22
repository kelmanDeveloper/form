<template>
  <n-config-provider :theme="theme">
    <n-global-style />
    <div class="app">
      <AccountForm />
    </div>
  </n-config-provider>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { NConfigProvider, NGlobalStyle, lightTheme } from 'naive-ui'
import AccountForm from './components/AccountForm.vue'

const theme = ref(lightTheme)
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  line-height: 1.6;
}

.app {
  min-height: 100vh;
  background-color: #f5f5f5;
}

#app {
  width: 100%;
}
</style> 