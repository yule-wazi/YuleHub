import express from 'express'
import cors from 'cors'
import videoRouter from './router/video.router.js'
import proxyRouter from './router/proxy.router.js'
import hentaiRouter from './router/hentai.router.js'
import videoController from './controller/video.controller.js'
import handleError from './utils/handleError.js'
import { PORT } from './config/globalVar.js'
import changeLocaltionIPAdress from './utils/changeLocationIPAdress.js'

const app = express()

// 使用CORS中间件解决跨域问题
app.use(cors())
app.use('/video', videoRouter)
app.use('/proxy', proxyRouter)
app.use('/hentai', hentaiRouter)
// Vercel 生产环境没有 vite 代理，前端直接请求 /api/*，
// 因此在 serverless 函数里也挂载一份 /api/* 路由（本地 dev 走 vite 代理，二者互不影响）。
app.use('/api/video', videoRouter)
app.use('/api/proxy', proxyRouter)
app.use('/api/hentai', hentaiRouter)
// /api/type 是 /video/type 的别名（动漫数据代理，前端按此路径请求）
app.get('/api/type', videoController.list)
app.use(handleError)

// 仅本地直接运行时启动服务器；作为 Vercel serverless 函数被 import 时不监听
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`服务器正在运行，访问地址：http://localhost:${PORT}`)
    // 修改node服务器HOST
    changeLocaltionIPAdress()
  })
}

export default app
