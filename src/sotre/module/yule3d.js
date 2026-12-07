import { defineStore } from 'pinia'
import { get3dList, search3dList } from '@/service/module/yule3d'

// sessionStorage 读写（刷新后仍能恢复「上一个 / 下一个」列表）
const PLAY_LIST_KEY = 'YULE3D_PLAY_LIST'
const PLAY_INDEX_KEY = 'YULE3D_PLAY_INDEX'
const readPlayList = () => {
  try {
    const list = JSON.parse(sessionStorage.getItem(PLAY_LIST_KEY) || '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
const readPlayIndex = () => {
  const n = Number(sessionStorage.getItem(PLAY_INDEX_KEY) || 0)
  return Number.isFinite(n) ? n : 0
}

const useYule3d = defineStore('yule3d', {
  state: () => {
    return {
      scrollTop: 0,
      // 推荐流（首页列表）
      feedList: [],
      total: 0,
      currentPage: 1,
      pageSize: 60,
      sort: 'newest',
      hasMore: true,
      // 搜索结果（分类 / 搜索页）
      searchList: [],
      searchTotal: 0,
      searchCurrentPage: 1,
      searchTag: '',
      searchSort: 'newest',
      searchHasMore: true,
      // 播放上下文：详情页「下一个视频」= 当前列表的下一条
      // 从首页进入时 playList=feedList；从搜索页进入时 playList=searchList
      playList: readPlayList(),
      playIndex: readPlayIndex(),
      loading: false,
    }
  },
  actions: {
    // 记录播放上下文（卡片点击 / 自动下一条），并持久化到 sessionStorage
    setPlayContext({ list, index } = {}) {
      if (Array.isArray(list)) this.playList = list
      if (typeof index === 'number') this.playIndex = index
      this.savePlay()
    },
    // 持久化当前播放上下文
    savePlay() {
      try {
        sessionStorage.setItem(PLAY_LIST_KEY, JSON.stringify(this.playList))
        sessionStorage.setItem(PLAY_INDEX_KEY, String(this.playIndex))
      } catch {
        // 忽略写入失败
      }
    },
    // 推荐流分页：拉取一页并追加 / 刷新
    async fetchFeed({ isRefresh = false, sort = this.sort, page = this.currentPage } = {}) {
      this.loading = true
      try {
        const res = await get3dList({ sort, o: (page - 1) * this.pageSize, n: this.pageSize })
        const rows = res?.data?.rows ?? []
        this.total = res?.data?.total ?? 0
        this.sort = sort
        if (isRefresh) {
          this.feedList = rows
          this.currentPage = page
        } else {
          this.feedList.push(...rows)
          this.currentPage = page
        }
        this.hasMore = this.feedList.length < this.total
      } finally {
        this.loading = false
      }
    },
    // 搜索分页：按关键词拉取一页，sort 决定排序
    async fetchSearch({
      isRefresh = false,
      tag = this.searchTag,
      sort = this.searchSort,
      page = this.searchCurrentPage,
    } = {}) {
      this.loading = true
      try {
        const res = await search3dList({
          q: tag,
          sort,
          o: (page - 1) * this.pageSize,
          n: this.pageSize,
        })
        const rows = res?.data?.rows ?? []
        this.searchTotal = res?.data?.total ?? 0
        this.searchTag = tag
        this.searchSort = sort
        if (isRefresh) {
          this.searchList = rows
          this.searchCurrentPage = page
        } else {
          this.searchList.push(...rows)
          this.searchCurrentPage = page
        }
        this.searchHasMore = this.searchList.length < this.searchTotal
      } finally {
        this.loading = false
      }
    },
  },
})
export default useYule3d
