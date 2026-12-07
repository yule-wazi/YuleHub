<template>
  <div ref="category" class="category">
    <!-- 统一标题条：与其他分区搜索页保持一致 -->
    <div class="title">
      <div class="tag">#{{ route.query.tag }}</div>
      <div class="text">一览</div>
    </div>
    <div class="container">
      <!-- 排序筛选 -->
      <div class="sort-tabs">
        <span
          v-for="tab in sortTabs"
          :key="tab.value"
          :class="['sort-tab', { active: activeSort === tab.value }]"
          @click="switchSort(tab.value)"
        >
          {{ tab.label }}
        </span>
      </div>
      <!-- 搜索结果 -->
      <div class="grid">
        <template v-for="(item, index) in store.searchList" :key="item.id">
          <VideoCard :item="item" :index="index" :list="store.searchList" />
        </template>
      </div>
      <!-- 触底加载 -->
      <Loading :dataList="store.searchList" @loadingEmit="loadMore" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import VideoCard from '../../cpns/videoCard.vue'
import Loading from '@/components/loading/loading.vue'
import useYule3d from '@/sotre/module/yule3d'
import { scrollRestore } from '@/utils/scrollRestore'

const route = useRoute()
const store = useYule3d()
const category = ref(null)

// 排序项（与首页一致）
const sortTabs = [
  { label: '最新', value: 'newest' },
  { label: '最热', value: 'popular' },
  { label: '时长', value: 'long' },
  { label: '标题', value: 'title' },
  { label: '最早', value: 'old' },
]
const activeSort = ref(store.searchSort || 'newest')

// 进入即请求搜索结果（关键词变了或列表为空时）
const tag = route.query.tag
if (tag && (store.searchTag !== tag || !store.searchList.length)) {
  store.searchTag = tag
  store.searchCurrentPage = 1
  store.fetchSearch({ isRefresh: true, tag, sort: activeSort.value })
}

// 搜索关键词变化时重新拉取（保持当前排序）
watch(
  () => route.query.tag,
  (newTag) => {
    if (!newTag) return
    store.searchTag = newTag
    store.searchCurrentPage = 1
    store.fetchSearch({ isRefresh: true, tag: newTag, sort: activeSort.value })
    nextTick(() => category.value?.scrollTo({ top: 0 }))
  },
)

// 触底加载
const loadMore = () => {
  if (store.loading || !store.searchHasMore) return
  store.searchCurrentPage++
  store.fetchSearch({ page: store.searchCurrentPage })
}

// 切换排序：搜索之后也能按 order 筛选
const switchSort = (value) => {
  if (value === activeSort.value) return
  activeSort.value = value
  store.searchCurrentPage = 1
  store.fetchSearch({ isRefresh: true, tag: route.query.tag, sort: value })
  category.value?.scrollTo({ top: 0 })
}

// 缓存滚动位置
scrollRestore('category', store)
</script>

<style lang="less" scoped>
.category {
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

/* 与其他分区搜索页统一的标题条 */
.title {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  line-height: 50px;
  margin: 20px 0;
  font-size: 20px;
  font-weight: 700;
  background-color: var(--comics-cardBg-color);
  .tag {
    color: #ff007a;
    max-width: 250px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .text {
    color: var(--comics-cardTitle-color);
  }
}

.container {
  width: 85vw;
  margin: 0 auto;
}

.sort-tabs {
  display: flex;
  gap: 8px;
  margin: 0 0 12px;
  overflow-x: auto;
  &::-webkit-scrollbar {
    height: 0;
  }
  .sort-tab {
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
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 15px;
  @media (min-width: 1000px) {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>