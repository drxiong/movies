# TMDB 电影浏览前端

基于 Vue 3 + Vite + iView 的前端应用，用于搜索 TMDB 电影、查看详情、管理待看清单并提供前端排序体验。

## 快速开始

1. 安装依赖

   ```bash
   pnpm install
   ```

2. 复制并填写环境变量（文件位于 `frontend/` 目录下）：

   ```bash
   cp .env.example .env
   # 编辑 .env，将 VITE_TMDB_API_KEY 替换为 TMDB v3 Read Access Token
   ```

3. 启动开发服务器

   ```bash
   pnpm dev
   ```

访问 http://localhost:5173 即可调试。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm test:unit` | Vitest 单元测试（store/composable） |
| `pnpm test:component` | 组件/页面测试 |
| `pnpm test:e2e` | Playwright 端到端测试 |
| `pnpm lint` / `pnpm stylelint` / `pnpm typecheck` | 质量检查 |
| `pnpm build` / `pnpm preview` | 生产构建与预览 |
| `pnpm analyze` | 生成 bundle 分析报告 |

更多细节参见 `specs/001-tmdb-frontend/quickstart.md`。
