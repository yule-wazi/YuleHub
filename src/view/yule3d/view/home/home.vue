<template>
  <div ref="home" class="home">
    <!-- 排序切换 -->
    <div class="tabs">
      <span
        v-for="tab in sortTabs"
        :key="tab.value"
        :class="['tab', { active: activeSort === tab.value }]"
        @click="switchSort(tab.value)"
      >
        {{ tab.label }}
      </span>
    </div>
    <!-- 列表 -->
    <div class="grid">
      <template v-for="(item, index) in store.feedList" :key="item.id">
        <VideoCard :item="item" :index="index" :list="store.feedList" />
      </template>
    </div>
    <!-- 触底加载 -->
    <Loading :dataList="store.feedList" @loadingEmit="loadMore" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import VideoCard from '../../cpns/videoCard.vue'
import Loading from '@/components/loading/loading.vue'
import useYule3d from '@/sotre/module/yule3d'
import { scrollRestore } from '@/utils/scrollRestore'

const store = useYule3d()
const home = ref(null)

const sortTabs = [
  { label: '最新', value: 'newest' },
  { label: '最热', value: 'popular' },
  { label: '时长', value: 'long' },
  { label: '标题', value: 'title' },
  { label: '最早', value: 'old' },
]
const activeSort = ref(store.sort || 'newest')

// 首次进入请求第一页
if (!store.feedList.length) {
  store.currentPage = 1
  store.fetchFeed({ isRefresh: true, sort: activeSort.value })
}

const loadMore = () => {
  if (store.loading || !store.hasMore) return
  store.currentPage++
  store.fetchFeed({ page: store.currentPage })
}

const switchSort = (value) => {
  if (value === activeSort.value) return
  activeSort.value = value
  store.sort = value
  store.currentPage = 1
  store.fetchFeed({ isRefresh: true, sort: value })
  home.value?.scrollTo({ top: 0 })
}

// 缓存滚动位置
scrollRestore('home', store)
</script>

<style lang="less" scoped>
.home {
  width: 100%;
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
  background-color: var(--comics-bg-color);
  &::-webkit-scrollbar {
    display: none;
  }
  @media (min-width: 1000px) {
    &::-webkit-scrollbar {
      display: block;
      width: 8px;
    }
    &::-webkit-scrollbar-thumb {
      background: #ff007a;
      border-radius: 4px;
    }
    &::-webkit-scrollbar-track {
      background: var(--comics-headerBg-color);
      border-radius: 4px;
    }
  }
}

.tabs {
  display: flex;
  gap: 8px;
  width: 85vw;
  margin: 16px auto 4px;
  overflow-x: auto;
  &::-webkit-scrollbar {
    height: 0;
  }
  .tab {
    flex-shrink: 0;
    font-size: 13px;
    color: var(--comics-cardSubTitle-color);
    cursor: pointer;
    padding: 4px 12px;
    border-radius: 4px;
    transition: all 0.3s;
    &:hover {
      color: var(--comics-cardTitle-color);
    }
    &.active {
      color: #ff007a;
      background: rgba(255, 0, 122, 0.15);
    }
  }
}

.grid {
  width: 85vw;
  margin: 12px auto 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 15px;
  @media (min-width: 1000px) {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
