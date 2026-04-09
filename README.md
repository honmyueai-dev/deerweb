# DeerWeb - 鹿場管理系統 Web 版

完整的現代化鹿場管理系統，包含前後端分離架構。

## 📁 專案結構

```
deerweb/
├── backend/              # Django REST API 後端
│   ├── deerfarm_project/  # Django 項目配置
│   ├── deerfarm_api/      # 業務應用
│   ├── manage.py          # Django 管理命令
│   └── requirements.txt    # Python 依賴
├── frontend/              # React 前端
│   ├── src/
│   ├── public/
│   ├── index.html
│   └── package.json       # Node 依賴
└── docker-compose.yml     # Docker 編排文件
```

## 🚀 功能特性

### 後端功能
- ✅ 鹿隻管理 (CRUD, 搜索, 年齡計算)
- ✅ 產品管理 (目錄, 庫存)
- ✅ 客戶管理 (信息, 聯絡)
- ✅ 銷售訂單管理
- ✅ 血統記錄管理
- ✅ RESTful API
- ✅ JWT 認證準備
- ✅ Django Admin 管理面板

### 前端功能
- ✅ 響應式設計 (使用 Ant Design)
- ✅ 鹿隻管理頁面
- ✅ 產品管理頁面
- ✅ 客戶管理頁面
- ✅ 儀表板
- ✅ 搜索和篩選
- ✅ 實時表格數據
- 🔄 銷售訂單（開發中）
- 🔄 血統圖表（規劃中）

## 📦 技術棧

### 後端
- **框架**: Django 4.2
- **API**: Django REST Framework 3.14
- **數據庫**: MySQL 8.0+
- **認證**: Django Auth
- **其他**: Django CORS

### 前端
- **框架**: React 18.2
- **構建**: Vite 5.0
- **UI 庫**: Ant Design 5.10
- **路由**: React Router 6.18
- **HTTP**: Axios 1.6
- **狀態管理**: Zustand 4.4

## 🛠️ 快速開始

### 前置條件
- Python 3.8+
- Node.js 18+
- MySQL 8.0+

### 1️⃣ 後端設置

```bash
cd backend

# 創建虛擬環境
python -m venv venv
source venv/bin/activate  # macOS/Linux
# 或
venv\Scripts\activate  # Windows

# 安裝依賴
pip install -r requirements.txt

# 複製環境配置
cp .env.example .env

# 編輯 .env 配置數據庫連接

# 遷移數據庫
python manage.py migrate

# 創建超級用戶
python manage.py createsuperuser

# 運行開發服務器
python manage.py runserver
```

服務器將在 `http://localhost:8000` 運行。

### 2️⃣ 前端設置

```bash
cd frontend

# 安裝依賴
npm install

# 開發模式
npm run dev
```

應用將在 `http://localhost:3000` 運行。

### 3️⃣ 訪問應用

- **Web 應用**: http://localhost:3000
- **後端 API**: http://localhost:8000/api/
- **Django Admin**: http://localhost:8000/admin/

## 🔌 API 端點

所有 API 端點都在 `/api/` 下：

| 資源 | 端點 | 方法 |
|------|------|------|
| 鹿隻 | `/api/deer/` | GET, POST, PUT, DELETE |
| 產品 | `/api/products/` | GET, POST, PUT, DELETE |
| 客戶 | `/api/customers/` | GET, POST, PUT, DELETE |
| 銷售 | `/api/sales/` | GET, POST, PUT, DELETE |
| 血統 | `/api/bloodlines/` | GET, POST, PUT, DELETE |

## 🐳 Docker 部署

### 使用 Docker Compose

```bash
# 構建和啟動容器
docker-compose up -d

# 數據庫遷移
docker-compose exec backend python manage.py migrate

# 創建超級用戶
docker-compose exec backend python manage.py createsuperuser
```

## 📝 數據庫架構

### 主要表結構

- **Deer** - 鹿隻信息
  - deer_no (編號)
  - name (名稱)
  - gender (性別)
  - birth_date (出生日期)
  - farm_name (牧場)

- **Product** - 產品信息
  - product_no (編號)
  - name (名稱)
  - category (分類)
  - unit_price (單價)
  - stock_quantity (庫存)

- **Customer** - 客戶信息
  - name (姓名)
  - phone (電話)
  - address (地址)

- **Sale** - 銷售訂單
  - sale_no (訂單編號)
  - customer_id (客戶)
  - sale_date (銷售日期)
  - total_amount (總金額)
  - status (狀態)

- **SaleItem** - 銷售項目
  - sale_id (訂單)
  - product_id (產品)
  - quantity (數量)
  - subtotal (小計)

- **Bloodline** - 血統記錄
  - deer1_id (鹿隻1)
  - deer2_id (鹿隻2)
  - relationship (關係)

## 🔐 安全性

- CORS 已配置
- CSRF 保護已啟用
- 環境變量用於敏感信息
- 數據庫密碼分離

## 📚 文檔

- [後端 API 文檔](backend/README.md)
- [前端開發文檔](frontend/README.md)

## 🚀 路線圖

- [ ] JWT 認證實現
- [ ] 用戶權限管理
- [ ] 銷售訂單完整實現
- [ ] 血統圖表可視化
- [ ] 報表生成功能
- [ ] 數據導出功能
- [ ] 移動端優化
- [ ] 多語言支持
- [ ] 單元測試覆蓋
- [ ] E2E 測試

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

## 📄 許可證

MIT License

## 📧 聯絡方式

如有問題或建議，歡迎聯絡開發團隊。

---

**最後更新**: 2024年4月8日  
**版本**: 1.0.0
