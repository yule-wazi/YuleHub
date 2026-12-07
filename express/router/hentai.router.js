import express from 'express'
import axios from 'axios'

const hentaiRouter = express.Router()

// 浏览器指纹头：hentaidb.xyz 在 Cloudflare 后面，会拦截非浏览器客户端。
// 带真实 UA + Referer 可显著降低被识别为机器人的概率。
const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  Referer: 'https://hentaidb.xyz/',
}

// 通用抓取：把任意 hentaidb API 路径透传并绕过 Cloudflare。
// 关键：用 axios 的 fetch adapter（底层走 undici），
// undici 的 TLS 指纹能通过 Cloudflare；而默认 http adapter / node-fetch / curl 会被拦 403。
async function fetchFromHentaiDb(path, query = {}) {
  const search = new URLSearchParams(query).toString()
  const url = `https://hentaidb.xyz${path}${search ? '?' + search : ''}`
  const res = await axios.get(url, {
    adapter: 'fetch',
    headers: BROWSER_HEADERS,
    timeout: 20000,
  })
  // 默认 transformResponse 会把 application/json 解析成对象，res.data 即对象
  return res.data
}

// 3d 分区列表：GET /hentai/3d?sort=popular&o=60&n=60
hentaiRouter.get('/3d', async (req, res) => {
  try {
    const data = await fetchFromHentaiDb('/api/3d', req.query)
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.json(data)
  } catch (error) {
    console.error('[hentai] /3d 抓取失败:', error.response?.status || error.message)
    res.status(error.response?.status || 502).json({
      error: '抓取失败',
      message: error.response?.statusText || error.message,
    })
  }
})

export default hentaiRouter
