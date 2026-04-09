# 鹿場管理系統 Web 版 - 前端

DeerWeb Frontend 是一個基於 React 和 Ant Design 的現代 web 應用。

## 功能模塊

- **首頁**: 儀表板、數據摘要
- **鹿隻管理**: 鹿隻信息管理、搜索、編輯
- **產品管理**: 產品目錄、庫存跟蹤
- **客戶管理**: 客戶信息、聯絡方式
- **銷售訂單**: 銷售管理、訂單跟蹤（即將推出）
- **血統管理**: 鹿隻血統記錄（即將推出）

## 技術棧

- React 18.2
- Vite 5.0
- Ant Design 5.10
- React Router 6.18
- Axios 1.6
- Zustand 4.4
- Day.js 1.11

## 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 開發模式

```bash
npm run dev
```

應用將在 `http://localhost:3000` 運行（自動代理到後端 API）。

### 3. 生產構建

```bash
npm run build
```

構建產物將在 `dist/` 目錄。

### 4. 預覽生產構建

```bash
npm run preview
```

## 目錄結構

```
src/
├── components/       # 可複用組件
├── pages/           # 頁面組件
├── services/        # API 服務
├── stores/          # 狀態管理 (Zustand)
├── assets/          # 靜態資源
├── App.jsx          # 主應用
└── main.jsx         # 入口文件
```

## 環境變量配置

在 `vite.config.js` 中配置後端 API 代理：

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

## API 調用示例

### 獲取鹿隻列表
```javascript
import { deerService } from '@/services'

const data = await deerService.getAll()
```

### 創建新鹿隻
```javascript
const response = await deerService.create({
  deer_no: '001',
  name: '小鹿',
  gender: 'M',
  birth_date: '2020-01-01',
})
```

## 構建部署

### Docker 部署

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 許可證

MIT License
