<template>
  <div class="videoCard" @click="goDetail">
    <div class="card-cover">
      <img v-if="cover" :src="cover" :alt="item.t" loading="lazy" @error="onImgError" />
      <div v-else class="card-placeholder"></div>
      <span v-if="item.d" class="card-duration">{{ formatDuration(item.d) }}</span>
    </div>
    <div class="card-title" :title="item.t">{{ item.t }}</div>
    <div class="card-tags" v-if="tags.length">
      <span v-for="(tag, i) in tags" :key="i" class="tag">{{ tag }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import useYule3d from '@/sotre/module/yule3d'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
  // 在列表中的索引，用于详情页「下一个视频」
  index: {
    type: Number,
    default: -1,
  },
  // 当前所在的列表（feedList / searchList / 相关列表），用于「下一个视频」取下一条
  list: {
    type: Array,
    default: () => [],
  },
})
const router = useRouter()
const store = useYule3d()

// 缩略图：相对路径拼 hentaidb 域名
const cover = ref(props.item.p ? `https://hentaidb.xyz${props.item.p}` : '')

// m 形如 "系列 · 角色"（中点分隔），或单独系列名；"Others" 表示杂项
const tags = computed(() => {
  if (!props.item.m || props.item.m === 'Others') return []
  return props.item.m.split(' · ')
})

const onImgError = () => {
  cover.value = ''
}

const formatDuration = (sec) => {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const goDetail = () => {
  // 记录播放上下文：详情页「下一个视频」= 当前列表的下一条
  if (props.index >= 0) {
    store.setPlayContext({ list: props.list, index: props.index })
  }
  router.push({
    path: '/3d/detail',
    query: {
      id: props.item.id,
      s: props.item.s,
      t: props.item.t,
      p: props.item.p,
      d: props.item.d,
      m: props.item.m,
    },
  })
}
</script>

<style lang="less" scoped>
.videoCard {
  cursor: pointer;
  .card-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 6px;
    overflow: hidden;
    background: #1a1a2e;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }
    &:hover img {
      transform: scale(1.05);
    }
    .card-placeholder {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #23233a, #16162a);
    }
    .card-duration {
      position: absolute;
      bottom: 6px;
      right: 6px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 3px;
    }
  }
  .card-title {
    margin-top: 8px;
    font-size: 14px;
    font-weight: 600;
    color: var(--comics-cardTitle-color);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .card-tags {
    margin-top: 4px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    .tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--primary-pink-color);
      background: var(--comics-tagBg-color);
      border: 1px solid var(--comics-border-color);
      border-radius: 4px;
      padding: 1px 6px;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
