<template>
  <div ref="detail" class="detail">
    <div class="detail-inner">
      <video v-if="videoUrl" class="player" :src="videoUrl" controls autoplay playsinline></video>
      <div v-else class="state">缺少视频数据</div>
      <div class="meta" v-if="title">
        <h1 class="title">{{ title }}</h1>
      </div>
      <el-button class="back" @click="goBack">← 返回列表</el-button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 视频直链：/v/30/{id}.mp4（bucket=30 为全局固定）
const videoUrl = route.query.id ? `https://hentaidb.xyz/v/30/${route.query.id}.mp4` : ''
const title = ref(route.query.t || route.query.s || '')

const detail = ref(null)
const goBack = () => {
  router.push('/3d/home')
}

onMounted(() => {
  window.scrollTo({ top: 0 })
})
</script>

<style lang="less" scoped>
.detail {
  width: 100%;
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
  background-color: var(--comics-bg-color);
}
.detail-inner {
  width: 85vw;
  max-width: 1000px;
  margin: 20px auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.player {
  width: 100%;
  max-height: 70vh;
  background: #000;
  border-radius: 8px;
}
.meta {
  .title {
    font-size: 20px;
    font-weight: 700;
    color: var(--comics-cardTitle-color);
    line-height: 1.4;
  }
}
.back {
  align-self: flex-start;
}
.state {
  padding: 40px 0;
  text-align: center;
  color: var(--comics-cardSubTitle-color);
}
</style>
