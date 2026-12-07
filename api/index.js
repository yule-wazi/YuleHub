import app from '../express/main.js'

// Vercel serverless 入口：把 Express app 直接作为请求处理器导出。
// vercel.json 已把所有 /api/* 重写到 /api/index，由这个 app 统一路由处理。
export default app
