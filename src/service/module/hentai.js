import MyRequest from '../request/index'

// hentaidb 分区数据（3d）。
// 重要：不能前端直连 hentaidb.xyz —— 它在 Cloudflare 后面（TLS 指纹拦截 + CORS 不允许跨域）。
// 统一走本地服务端代理：express(/api/hentai) 用 undici fetch 抓取后再返回，
// 前端只请求同源 /api/hentai，经 vite 代理转发到 3000 的 express。
export function getHentai3dList({ sort = 'popular', o = 0, n = 60 } = {}) {
  MyRequest.setBaseUrl(`/api/hentai/3d?sort=${sort}&o=${o}&n=${n}`)
  return MyRequest.get()
}
