# DeerWeb 快速開始指南

## 🚀 5 分鐘快速啟動

### 方案 A：本地開發（推薦用於開發）

#### 後端啟動

```bash
cd backend

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux  
python -m venv venv
source venv/bin/activate

# 安裝依賴
pip install -r requirements.txt

# 設置環境
cp .env.example .env

# 編輯 .env 文件（配置數據庫信息）

# 初始化數據庫
python manage.py migrate

# 創建管理員用戶
python manage.py createsuperuser

# 啟動開發服務器
python manage.py runserver
```

✅ 後端運行在 http://localhost:8000

#### 前端啟動（新終端）

```bash
cd frontend

# 安裝依賴
npm install

# 啟動開發服務器
npm run dev
```

✅ 前端運行在 http://localhost:3000

### 方案 B：Docker 部署（推薦用於生產）

```bash
# 在專案根目錄
docker-compose up -d

# 初始化數據庫
docker-compose exec backend python manage.py migrate

# 創建管理員用戶
docker-compose exec backend python manage.py createsuperuser
```

✅ 所有服務自動運行

## 🔗 訪問應用

| 服務 | URL | 說明 |
|------|-----|------|
| 前端應用 | http://localhost:3000 | React 應用 |
| 後端 API | http://localhost:8000/api/ | REST API |
| Django Admin | http://localhost:8000/admin/ | 後台管理 |

## 📊 首次使用

1. **訪問應用**: http://localhost:3000
2. **查看首頁**: 儀表板顯示統計數據
3. **新增鹿隻**: 進入「鹿隻管理」→ 點擊「新增鹿隻」
4. **管理產品**: 進入「產品管理」→ 新增/編輯產品
5. **管理客戶**: 進入「客戶管理」→ 客戶列表

## 🔧 常見命令

### 後端操作

```bash
# 遷移數據庫
python manage.py migrate

# 創建數據庫表
python manage.py makemigrations

# 進入 Python shell
python manage.py shell

# 收集靜態文件
python manage.py collectstatic

# 運行測試
python manage.py test
```

### 前端操作

```bash
# 開發模式
npm run dev

# 生產構建
npm run build

# 預覽構建結果
npm run preview

# 安裝新包
npm install package-name
```

## 📝 配置說明

### 數據庫配置 (backend/.env)

```env
# MySQL 連接
DB_HOST=localhost
DB_PORT=3306
DB_NAME=deerfarm
DB_USER=root
DB_PASSWORD=你的密碼
```

### CORS 配置 (backend/deerfarm_project/settings.py)

前端已自動通過 Vite proxy 連接到後端 `/api/` 路徑。

## 🐛 故障排除

### 問題：連接到數據庫失敗

```
解決方案：
1. 確認 MySQL 服務正在運行
2. 檢查 .env 文件中的數據庫連接信息
3. 確認數據庫 'deerfarm' 已建立
```

### 問題：npm install 失敗

```
解決方案：
1. 清空 npm 緩存: npm cache clean --force
2. 刪除 node_modules 文件夾和 package-lock.json
3. 重新執行 npm install
```

### 問題：前端無法連接到後端

```
解決方案：
1. 檢查後端服務是否正在運行
2. 檢查 Vite 代理配置
3. 檢查 CORS 設置
```

## 📚 更多資源

- [後端完整文檔](backend/README.md)
- [前端完整文檔](frontend/README.md)
- [Django 官方文檔](https://docs.djangoproject.com/)
- [React 官方文檔](https://react.dev/)

## 🆘 需要幫助？

- 查看日誌: 終端會顯示詳細的錯誤信息
- Django Admin：訪問 http://localhost:8000/admin/ 管理數據
- 後端 API：訪問 http://localhost:8000/api/ 查看可用端點

---

祝您使用愉快！ 🦌
