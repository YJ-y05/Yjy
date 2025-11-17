<template>
  <div>
    <AppHeader></AppHeader>
    <app-main></app-main>
    <APPNavbar></APPNavbar>
  </div>
</template>

<script setup lang="ts">
import AppHeader from "@/components/AppHeader/index.vue"
import AppMain from "@/components/APPMain/index.vue"
import APPNavbar from "@/components/APPNavbar/index.vue"
</script>

<style scoped>
.header {
  position: absolute;
  line-height: 50px;
  padding: 0;
  top: 0;
  left: 0;
  right: 0;
  background-color: #2d3a4b;
}

.navbar{
  position: absolute;
  width: 230px;
  top: 50px;
  left: 0;
  bottom: 0;
  overflow-y: auto;
  background-color: #545c64;
}

.main{
  position: absolute;
  top: 50px;
  left: 230px;
  bottom: 0px;
  right: 0;
  padding: 10px;
  overflow-y: auto;
}
</style>