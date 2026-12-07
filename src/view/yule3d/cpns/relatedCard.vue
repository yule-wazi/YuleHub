<template>
  <div
    class="relatedCard"
    :class="[
      { 'is-cover': variant === 'cover' },
      { 'is-large': size === 'large' && variant !== 'cover' },
    ]"
    @click="goDetail"
  >
    <!-- 封面铺满整张卡（Up next 用）：底部叠加标题 + 日期 + 时长 -->
    <div v-if="variant === 'cover'" class="cover-full">
      <img v-if="cover" :src="cover" :alt="item.t" loading="lazy" @error="onImgError" />
      <div v-else class="cover-placeholder"></div>
      <div class="cover-overlay">
        <div class="cover-title" :title="item.t">{{ item.t }}</div>
        <div class="cover-meta">
          <span v-if="time" class="cover-time">{{ time }}</span>
          <span v-if="item.d" class="cover-duration">{{ formatDuration(item.d) }}</span>
        </div>
      </div>
    </div>

    <!-- 横向小卡（相关作者 / 相关视频用） -->
    <template v-else>
      <div class="rc-cover">
        <img v-if="cover" :src="cover" :alt="item.t" loading="lazy" @error="onImgError" />
        <span v-if="item.d" class="rc-duration">{{ formatDuration(item.d) }}</span>
      </div>
      <div class="rc-info">
        <div class="rc-title" :title="item.t">{{ item.t }}</div>
        <div class="rc-meta" v-if="author || time">
          <span v-if="author" class="rc-author">{{ author }}</span>
          <span v-if="time" class="rc-time">{{ time }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useYule3d from '@/sotre/module/yule3d'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
  // 在列表中的索引（用于「下一个视频」取下一条）
  index: {
    type: Number,
    default: -1,
  },
  // 当前所在的相关列表
  list: {
    type: Array,
    default: () => [],
  },
  // 外观变体：cover=封面铺满（Up next 用）；list=横向小卡（相关作者/视频用）
  variant: {
    type: String,
    default: 'list',
  },
  // 尺寸：normal=默认（侧栏相关作者）；large=加大（主区相关视频）
  size: {
    type: String,
    default: 'normal',
  },
})
const router = useRouter()
const store = useYule3d()

// 缩略图：相对路径拼 hentaidb 域名（随 item 变化，Up next 切换时要更新）
const imgError = ref(false)
const cover = computed(() => {
  if (imgError.value || !props.item.p) return ''
  return `https://hentaidb.xyz${props.item.p}`
})
const onImgError = () => {
  imgError.value = true
}
// 切换到新视频时重置错误状态
watch(
  () => props.item.id,
  () => {
    imgError.value = false
  },
)

// m 形如 "作者 · 角色"，"Others" 表示杂项
const parsed = computed(() => {
  const m = props.item.m
  if (!m || m === 'Others') return { author: '', character: '' }
  const parts = String(m).split('·')
  return { author: parts[0]?.trim() || '', character: parts[1]?.trim() || '' }
})
const author = computed(() => parsed.value.author)

// p 末尾 ?v=<unix 秒> 为上传时间
const time = computed(() => {
  const v = props.item.p?.match(/v=(\d+)/)?.[1]
  if (!v) return ''
  const d = new Date(Number(v) * 1000)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
})

const formatDuration = (sec) => {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

const route = useRoute()

// 点击相关作者 / 相关视频卡片：
// 不替换当前列表，而是把本条「插入到当前播放项之后」，播完它后继续原列表；
// 若本条已在当前列表里（如「下一个视频」本就属于该列表），则直接跳到它、不重复插入。
const goDetail = () => {
  const item = props.item
  const list = Array.isArray(store.playList) ? store.playList : []
  const existIdx = list.findIndex((x) => String(x.id) === String(item.id))
  if (existIdx >= 0) {
    store.setPlayContext({ index: existIdx })
  } else {
    const curIdx = list.findIndex((x) => String(x.id) === String(route.query.id))
    // 复制一份再插入，避免污染原始列表（首页 feedList / 搜索 searchList）
    const newList = list.slice()
    if (curIdx >= 0) {
      newList.splice(curIdx + 1, 0, item)
      store.setPlayContext({ list: newList, index: curIdx + 1 })
    } else {
      newList.unshift(item)
      store.setPlayContext({ list: newList, index: 0 })
    }
  }
  router.push({
    path: '/3d/detail',
    query: {
      id: item.id,
      s: item.s,
      t: item.t,
      p: item.p,
      d: item.d,
      m: item.m,
    },
  })
}
</script>

<style lang="less" scoped>
.relatedCard {
  display: flex;
  gap: 10px;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.2s;
  &:hover {
    background: var(--comics-tagBg-color);
  }

  /* 加大版（主区相关视频用） */
  &.is-large {
    gap: 14px;
    .rc-cover {
      width: 200px;
    }
    .rc-title {
      font-size: 14px;
    }
    .rc-meta {
      font-size: 13px;
    }
  }

  .rc-cover {
    position: relative;
    flex-shrink: 0;
    width: 140px;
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
    .rc-duration {
      position: absolute;
      bottom: 4px;
      right: 4px;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      font-size: 11px;
      padding: 1px 5px;
      border-radius: 3px;
    }
  }

  .rc-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;

    .rc-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--comics-cardTitle-color);
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      word-break: break-word;
    }

    .rc-meta {
      margin-top: 6px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 12px;
      color: var(--comics-cardSubTitle-color);
      .rc-author {
        color: var(--primary-pink-color);
      }
    }
  }

  /* 封面铺满整张卡（Up next） */
  &.is-cover {
    display: block;
    gap: 0;

    .cover-full {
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
      .cover-placeholder {
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #23233a, #16162a);
      }

      .cover-overlay {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 24px 10px 8px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.78), transparent);

        .cover-title {
          font-size: 13px;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }

        .cover-meta {
          margin-top: 5px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.85);

          .cover-duration {
            background: rgba(0, 0, 0, 0.55);
            padding: 1px 5px;
            border-radius: 3px;
          }
        }
      }
    }
  }
}
</style>
