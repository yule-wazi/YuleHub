<template>
  <div class="latest" :class="{ 'latest-3d': partition === 'Yule3D' }">
    <div class="latestHeader">
      <div class="title">{{ partition }}</div>
      <div class="more">
        <el-button style="width: 100%; margin-top: 12px" @click="handleNavClick(partition)">
          查看更多
          <el-icon><ArrowRightBold /></el-icon>
        </el-button>
      </div>
    </div>
    <div class="latestList">
      <template v-if="partition === 'Yule插画'">
        <template v-for="item of latestComics">
          <div class="latestItem">
            <ImageItemComics v-if="item" :itemData="item" :dataList="vipStore.vipImgData" />
          </div>
        </template>
      </template>
      <template v-else-if="partition === 'Yule漫画'">
        <template v-for="item of latestPica">
          <div class="latestItem">
            <ImageItemPica v-if="item" :itemData="item" :dataList="picaStore.categoryList" />
          </div>
        </template>
      </template>
      <template v-else-if="partition === 'Yule小说'">
        <template v-for="item in latestNovel">
          <div class="latestItem">
            <ImageItemNovel v-if="item" :itemData="item" />
          </div>
        </template>
      </template>
      <template v-else-if="partition === 'Yule动漫'">
        <template v-for="item in latestVideo">
          <div class="latestItem latestItem-video" v-if="item" @click="goVideoDetail(item)">
            <div class="video-cover">
              <img :src="item.vod_pic" :alt="item.vod_name" />
              <div class="video-score" v-if="item.vod_douban_score > 0">
                {{ item.vod_douban_score }}
              </div>
            </div>
            <div class="video-info">
              <div class="video-title">{{ item.vod_name }}</div>
              <div class="video-remarks">{{ item.vod_remarks }}</div>
            </div>
          </div>
        </template>
      </template>
      <template v-else-if="partition === 'Yule3D'">
        <template v-for="(item, index) in latest3d">
          <div
            class="latestItem latestItem-video latestItem-3d"
            v-if="item"
            @click="go3dDetail(item, index)"
          >
            <div class="video-cover">
              <img v-if="item.p" :src="threeDCover(item.p)" :alt="item.t" @error="hide3dImg" />
            </div>
            <div class="video-info">
              <div class="video-title">{{ item.t }}</div>
              <div class="d3-author" v-if="parsedAuthor(item.m)">{{ parsedAuthor(item.m) }}</div>
            </div>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRightBold } from '@element-plus/icons-vue'
import ImageItemComics from '@/view/comics/cpns/imageItem.vue'
import ImageItemNovel from '@/view/novel/cpns/imageItem.vue'
import ImageItemPica from '@/view/pica/cpns/imageItem.vue'
import { useNavClick } from '@/utils/useNavClick'
import usePica from '@/sotre/module/pica'
import useNovel from '@/sotre/module/novel'
import useVip from '@/sotre/module/vip'
import useVideo from '@/sotre/module/video'
import useYule3d from '@/sotre/module/yule3d'

const props = defineProps({
  partition: {
    type: String,
    default: '',
  },
})
const router = useRouter()
const vipStore = useVip()
const picaStore = usePica()
const novelStore = useNovel()
const videoStore = useVideo()
const yule3dStore = useYule3d()
const { handleNavClick } = useNavClick()

// 动漫详情跳转
const goVideoDetail = (item) => {
  videoStore.videoDetail = item
  router.push('/video/detail')
}

const latestComics = computed(() => {
  return vipStore.vipImgData.length ? vipStore.vipImgData.slice(0, 10) : new Array(10)
})
const latestPica = computed(() => {
  return picaStore.categoryList.length ? picaStore.categoryList.slice(0, 10) : new Array(10)
})
const latestNovel = computed(() => {
  return novelStore.novelList.length ? novelStore.novelList.slice(0, 10) : new Array(10)
})
const latestVideo = computed(() => {
  return videoStore.animeList.length ? videoStore.animeList.slice(0, 10) : new Array(10)
})
const latest3d = computed(() => {
  return yule3dStore.feedList.length ? yule3dStore.feedList.slice(0, 8) : new Array(8)
})

// 3D 缩略图：相对路径拼 hentaidb 域名
const threeDCover = (p) => (p ? `https://hentaidb.xyz${p}` : '')
// 封面加载失败则隐藏，露出底色
const hide3dImg = (e) => {
  e.target.style.display = 'none'
}
// m 形如 "作者 · 角色"，"Others" 表示杂项；只取作者
const parsedAuthor = (m) => {
  if (!m || m === 'Others') return ''
  return String(m).split('·')[0].trim()
}
// 3D 详情跳转：带上播放上下文（当前首页列表），详情页「下一个视频」才能接着播
const go3dDetail = (item, index) => {
  yule3dStore.setPlayContext({ list: yule3dStore.feedList, index })
  router.push({
    path: '/3d/detail',
    query: { id: item.id, s: item.s, t: item.t, p: item.p, d: item.d, m: item.m },
  })
}
</script>

<style lang="less" scoped>
.latest {
  margin-bottom: 20px;

  // 3D 分区：一行 4 个，共 8 个（桌面 2 行×4，移动端 2 列×4 行）
  &.latest-3d .latestList {
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(2, 1fr);
    @media (max-width: 1000px) {
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(4, 1fr);
    }
  }

  .latestHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10px;
    border-bottom: 2px solid var(--comics-border-color);
    :deep(.el-button) {
      transition: 0.2s;
      background-color: transparent;
      border: 1px var(--comics-border-color) solid;
      border: none;
      color: var(--comics-cardText-color);
      margin: 0 !important;
      &:hover {
        background-color: var(--primary-pink-color);
        color: #edeef5;
      }
    }
    .title {
      position: relative;
      font-size: 18px;
      font-weight: 500;
      color: var(--comics-cardText-color);
      &::after {
        content: '';
        position: absolute;
        bottom: -4px;
        left: 0;
        width: 100%;
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, var(--primary-pink-color), transparent);
        transition: width 0.3s ease;
      }
    }
  }
  .latestList {
    display: grid;
    margin-top: 10px;
    grid-template-rows: repeat(2, 1fr);
    grid-template-columns: repeat(5, 1fr);
    gap: 20px;
    @media (max-width: 1000px) {
      grid-template-rows: repeat(5, 1fr);
      grid-template-columns: repeat(2, 1fr);
    }
    .latestItem {
      width: 100%;
      aspect-ratio: 2/3;
      min-width: 0;
      border-radius: 5px;
      overflow: hidden;
      background-color: var(--comics-headerIcon-color);
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      :deep(.imageItem) {
        width: 100%;
        height: 100%;
        padding: 0;
        display: block;
        .image {
          width: 100%;
          height: 100%;
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
        .item {
          height: 100%;
          width: 100%;
          margin: 0;
        }
        .content {
          transform: translateY(-95%);
          background-color: var(--comics-cardBg-color);
          height: auto;
          .title {
            font-size: clamp(10px, 1vw, 16px);
          }
          .tagList {
            flex-wrap: nowrap;
          }
        }
        .novelContent {
          position: absolute;
          // background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(5px);
        }
      }
      :deep(.card-cover) {
        height: 100% !important;
      }
    }
    // 动漫卡片独立样式
    .latestItem-video {
      display: flex;
      flex-direction: column;
      aspect-ratio: unset !important;
      background: transparent !important;
      overflow: visible !important;
      cursor: pointer;

      // 3D 卡片：缩略图为 16:9 横版，封面改用 16:9（动漫仍保持 3/4）
      &.latestItem-3d .video-cover {
        aspect-ratio: 16 / 9;
      }

      .video-cover {
        position: relative;
        width: 100%;
        aspect-ratio: 3/4;
        border-radius: 6px;
        overflow: hidden;
        background: #1a1a2e;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }
        // &:hover img {
        //   transform: scale(1.05);
        // }

        .video-score {
          position: absolute;
          bottom: 6px;
          left: 6px;
          background: rgba(255, 0, 122, 0.9);
          color: #fff;
          font-size: 11px;
          font-weight: bold;
          padding: 2px 6px;
          border-radius: 3px;
        }
      }

      .video-info {
        padding-top: 8px;

        .video-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--comics-cardTitle-color);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .video-remarks {
          font-size: 12px;
          color: var(--comics-cardSubTitle-color);
          margin-top: 4px;
        }

        .d3-author {
          font-size: 12px;
          color: var(--comics-cardSubTitle-color);
          margin-top: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>
