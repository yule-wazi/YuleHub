import { defineStore } from 'pinia'
import { get3dList, search3dList } from '@/service/module/yule3d'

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
      loading: false,
    }
  },
  actions: {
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
