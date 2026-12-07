import MyRequest from '../request/index'

// 3D 分区数据（来源 hentaidb.xyz）。
// 重要：不能前端直连 hentaidb.xyz —— 它在 Cloudflare 后面（TLS 指纹拦截 + CORS 不允许跨域）。
// 统一走本地服务端代理：express(/api/hentai) 用 undici fetch 抓取后再返回，
// 前端只请求同源 /api/hentai，经 vite 代理转发到 3000 的 express。
// 接口：GET /api/hentai/3d?sort=popular&o=0&n=60
//   sort：popular / newest / long / title / old
//   o：offset 偏移；n：每页条数
//   q：搜索关键词；f：系列 slug；c：角色 slug；tag：标签
export function get3dList({ sort = 'newest', o = 0, n = 60 } = {}) {
  MyRequest.setBaseUrl(`/api/hentai/3d?sort=${sort}&o=${o}&n=${n}`)
  return MyRequest.get()
}

// 3D 分区搜索：按关键词 / 系列 / 角色 / 标签 缩小范围，sort 决定结果排序。
// sort 与 q 可同时使用：先按关键词缩小范围，再按 sort 排序。
export function search3dList({
  q = '',
  f = '',
  c = '',
  tag = '',
  sort = 'newest',
  o = 0,
  n = 60,
} = {}) {
  const params = new URLSearchParams({ sort, o, n }).toString()
  const extra = [
    q ? `q=${encodeURIComponent(q)}` : '',
    f ? `f=${encodeURIComponent(f)}` : '',
    c ? `c=${encodeURIComponent(c)}` : '',
    tag ? `tag=${encodeURIComponent(tag)}` : '',
  ]
    .filter(Boolean)
    .join('&')
  MyRequest.setBaseUrl(`/api/hentai/3d?${params}${extra ? '&' + extra : ''}`)
  return MyRequest.get()
}
