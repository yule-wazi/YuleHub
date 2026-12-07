<template>
  <div class="yule3d">
    <HeaderCompoment title="Yule3D" @searchClickEmit="searchClick" />
    <RouterView v-slot="{ Component }">
      <KeepAlive :include="['home', 'category']">
        <component :is="Component" />
      </KeepAlive>
    </RouterView>
  </div>
</template>

<script setup>
import { KeepAlive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import HeaderCompoment from '@/components/headerComponent/headerCompoment.vue'
import useYule3d from '@/sotre/module/yule3d'

const store = useYule3d()
const router = useRouter()
const route = useRoute()

// 点击顶部搜索框：跳转分类 / 搜索页
const searchClick = (tag) => {
  if (!tag) return
  store.searchTag = tag
  store.searchCurrentPage = 1
  const target = { path: '/3d/category', query: { tag } }
  if (route.path === '/3d/category') {
    router.replace(target)
  } else {
    router.push(target)
  }
}
</script>

<style lang="less" scoped>
.yule3d {
  height: 100vh;
  width: 100%;
  overflow: hidden;
  padding-top: 60px;
  box-sizing: border-box;
  background-color: var(--comics-bg-color);
}
</style>
