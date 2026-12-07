<template>
  <div ref="detail" class="detail">
    <div class="detail-inner grid-area">
      <!-- 主区：播放器 + 信息卡 + 相关视频（按角色） -->
      <div class="main">
        <VideoPlayer
          v-if="videoUrl"
          class="area-player"
          ref="videoPlayerRef"
          :poster="poster"
          :currentEpisodeName="title"
          :videoUrl="videoUrl"
          volumeKey="3d"
          @nextEpisode="playNext"
        />
        <div v-else class="state area-player">缺少视频数据</div>

        <!-- 信息卡：标题 / 作者 / 上传时间 / 角色 -->
        <div class="info-card area-info">
          <div class="info-cover" v-if="poster">
            <img :src="poster" :alt="title" />
          </div>
          <div class="info-body">
            <h1 class="title">{{ title }}</h1>
            <div class="meta-row" v-if="author || uploadTime">
              <span v-if="author" class="author">作者：{{ author }}</span>
              <span v-if="uploadTime" class="time">上传：{{ uploadTime }}</span>
            </div>
            <div class="char-row" v-if="character">
              <span class="char-label">角色</span>
              <span class="char-tag" :title="character" @click="goCharacter">{{ character }}</span>
            </div>
          </div>
        </div>

        <!-- 相关视频：按角色搜索 -->
        <div class="related-block area-related">
          <h3 class="block-title">相关视频</h3>
          <div class="related-grid" v-if="relatedChar.length">
            <RelatedCard
              v-for="(item, i) in relatedChar"
              :key="item.id"
              :item="item"
              :index="i"
              :list="relatedChar"
              size="large"
            />
          </div>
          <div class="related-empty" v-else>暂无相关视频</div>
        </div>
      </div>

      <!-- 侧栏：Up next + 相关作者 -->
      <div class="sidebar">
        <div class="side-block area-upnext" v-if="upNext">
          <h3 class="block-title">Up next</h3>
          <RelatedCard
            :item="upNext"
            :index="currentListIndex + 1"
            :list="store.playList"
            variant="cover"
          />
        </div>
        <div class="side-block area-author" v-if="relatedAuthor.length">
          <div class="block-head">
            <h3 class="block-title">相关作者</h3>
            <span class="more" @click="goAuthorList">查看更多</span>
          </div>
          <div class="author-list">
            <RelatedCard
              v-for="(item, i) in relatedAuthor"
              :key="item.id"
              :item="item"
              :index="i"
              :list="relatedAuthor"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VideoPlayer from '@/components/videoPlayer/videoPlayer.vue'
import RelatedCard from '../../cpns/relatedCard.vue'
import useYule3d from '@/sotre/module/yule3d'
import { search3dList } from '@/service/module/yule3d'

const route = useRoute()
const router = useRouter()
const store = useYule3d()
const detail = ref(null)
const videoPlayerRef = ref(null)

// 当前项在播放列表中的索引（以 route.query.id 为准，保证刷新 / 前进后退一致）
const currentListIndex = computed(() => {
  const qid = route.query.id
  if (qid == null) return -1
  const list = store.playList
  if (!Array.isArray(list)) return -1
  return list.findIndex((x) => String(x.id) === String(qid))
})

// 当前播放项：优先从播放列表按 id 查找，否则用 query 兜底（直接访问 / 刷新）
const current = computed(() => {
  const idx = currentListIndex.value
  if (idx >= 0 && store.playList[idx]) return store.playList[idx]
  return {
    id: route.query.id,
    s: route.query.s,
    t: route.query.t,
    p: route.query.p,
    d: route.query.d,
    m: route.query.m,
  }
})

// m 形如 "作者 · 角色"，"Others" 表示杂项
const parsed = computed(() => {
  const m = current.value?.m
  if (!m || m === 'Others') return { author: '', character: '' }
  const parts = String(m).split('·')
  return { author: parts[0]?.trim() || '', character: parts[1]?.trim() || '' }
})
const author = computed(() => parsed.value.author)
const character = computed(() => parsed.value.character)

const videoUrl = computed(() =>
  current.value?.id ? `https://hentaidb.xyz/v/30/${current.value.id}.mp4` : '',
)
const poster = computed(() => (current.value?.p ? `https://hentaidb.xyz${current.value.p}` : ''))
const title = computed(() => current.value?.t || current.value?.s || '3D 视频')

// 上传时间：p 末尾 ?v=<unix 秒>
const uploadTime = computed(() => {
  const v = current.value?.p?.match(/v=(\d+)/)?.[1]
  if (!v) return ''
  const d = new Date(Number(v) * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
})

// 「下一个视频」= 当前列表的下一条
const upNext = computed(() => {
  const idx = currentListIndex.value
  if (idx >= 0 && store.playList[idx + 1]) return store.playList[idx + 1]
  return null
})

// 播放结束 / 点下一集 → 切到下一条（原地更新地址，不新增历史记录）
const playNext = () => {
  const next = upNext.value
  if (!next) return
  const idx = store.playList.findIndex((x) => String(x.id) === String(next.id))
  if (idx >= 0) store.setPlayContext({ index: idx })
  router.replace({
    path: '/3d/detail',
    query: { id: next.id, s: next.s, t: next.t, p: next.p, d: next.d, m: next.m },
  })
}

// 相关作者 / 相关视频（按角色）
const relatedAuthor = ref([])
const relatedChar = ref([])

const fetchRelated = async () => {
  const item = current.value
  if (!item?.id) return
  const { author: a, character: c } = parsed.value
  try {
    if (a) {
      const res = await search3dList({ q: a, sort: 'newest', n: 6 })
      relatedAuthor.value = (res?.data?.rows ?? []).filter((r) => r.id !== item.id).slice(0, 6)
    } else {
      relatedAuthor.value = []
    }
  } catch {
    relatedAuthor.value = []
  }
  try {
    if (c) {
      const res = await search3dList({ q: c, sort: 'newest', n: 30 })
      relatedChar.value = (res?.data?.rows ?? []).filter((r) => r.id !== item.id)
    } else {
      relatedChar.value = []
    }
  } catch {
    relatedChar.value = []
  }
}

// 当前项变化（进入 / 自动下一条）时刷新相关列表
watch(() => current.value?.id, fetchRelated, { immediate: true })

// 点击角色 → 跳角色搜索页
const goCharacter = () => {
  if (!character.value) return
  router.push({ path: '/3d/category', query: { tag: character.value } })
}

// 「相关作者」查看更多 → 按作者名进入列表页
const goAuthorList = () => {
  if (!author.value) return
  router.push({ path: '/3d/category', query: { tag: author.value } })
}

// 切换视频（自动下一条 / 点击相关作者或相关视频）后回到顶部
// 注意：滚动容器是 .detail 这个 div（overflow:auto），不是 window
watch(
  () => current.value?.id,
  () => {
    detail.value?.scrollTo({ top: 0 })
  },
  { flush: 'post' },
)
</script>

<style lang="less" scoped>
.detail {
  width: 100%;
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
  background-color: var(--comics-bg-color);
  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--primary-pink-color);
    border-radius: 4px;
  }
  &::-webkit-scrollbar-track {
    background: var(--comics-headerBg-color);
    border-radius: 4px;
  }
}

.detail-inner {
  width: 100%;
  max-width: 90vw;
  margin: 20px auto;
}

.grid-area {
  display: grid;
  gap: 20px;

  @media (min-width: 1000px) {
    grid-template-columns: minmax(0, 1fr) 350px;
  }
  @media (max-width: 1000px) {
    display: flex;
    flex-direction: column;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;

    .main,
    .sidebar {
      display: contents;
    }
    /* 移动端顺序：播放器 → 信息卡 → 下一集 → 相关作者 → 相关视频 */
    .area-player {
      order: 1;
    }
    .area-info {
      order: 2;
    }
    .area-upnext {
      order: 3;
    }
    .area-author {
      order: 4;
    }
    .area-related {
      order: 5;
    }
  }
}

.main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.state {
  padding: 40px 0;
  text-align: center;
  color: var(--comics-cardSubTitle-color);
}

.block-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 700;
  color: var(--comics-cardTitle-color);
}

/* 区块标题 + 查看更多（相关作者用） */
.block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  .block-title {
    margin: 0;
  }
  .more {
    flex-shrink: 0;
    font-size: 13px;
    color: var(--comics-cardSubTitle-color);
    cursor: pointer;
    transition: color 0.2s;
    &:hover {
      color: var(--primary-pink-color);
    }
  }
}

/* 信息卡 */
.info-card {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: var(--comics-cardBg-color);
  border-radius: 8px;

  @media (max-width: 768px) {
    gap: 12px;
    padding: 14px;
    .info-cover {
      display: none;
    }
    .info-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      .title {
        flex-basis: 100%;
      }
      .meta-row {
        margin-bottom: 0;
      }
    }
  }

  .info-cover {
    flex-shrink: 0;
    img {
      width: 160px;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      border-radius: 8px;
      background: #1a1a2e;
    }
  }

  .info-body {
    flex: 1;
    min-width: 0;

    .title {
      margin: 0 0 10px;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.4;
      color: var(--comics-cardTitle-color);
      word-break: break-word;
    }

    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 10px;
      font-size: 13px;
      color: var(--comics-cardSubTitle-color);
      .author {
        color: var(--primary-pink-color);
        font-weight: 600;
      }
    }

    .char-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;

      .char-label {
        color: #888888;
      }
      .char-tag {
        color: var(--primary-pink-color);
        background: var(--comics-tagBg-color);
        border: 1px solid var(--comics-border-color);
        border-radius: 4px;
        padding: 2px 10px;
        cursor: pointer;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition: all 0.2s;
        &:hover {
          border-color: var(--primary-pink-color);
        }
      }
    }

    .actions {
      margin-top: 14px;
      .back {
        background: var(--primary-pink-color);
        border: none;
        color: #ffffff;
      }
    }
  }
}

/* 相关视频（按角色） */
.related-block {
  .related-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(460px, 1fr));
    gap: 12px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .related-empty {
    padding: 32px 0;
    text-align: center;
    font-size: 14px;
    color: var(--comics-cardSubTitle-color);
    background: var(--comics-cardBg-color);
    border-radius: 8px;
  }
}

/* 侧栏 */
.side-block {
  .author-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
}
</style>
