# 鹿場管理系統 - Web 版後端

DeerWeb Backend 是一個基於 Django REST Framework 的現代 web API 應用。

## 功能模塊

- **鹿隻管理**: 鹿隻信息、血統管理、年齡計算
- **產品管理**: 產品目錄、庫存管理
- **客戶管理**: 客戶信息、聯絡方式
- **銷售管理**: 銷售訂單、銷售項目
- **血統管理**: 鹿隻血統關係記錄

## 技術棧

- Django 4.2
- Django REST Framework 3.14
- MySQL/MariaDB
- Python 3.8+

## 快速開始

### 1. 環境設置

```bash
# 創建虛擬環境
python -m venv venv

# 啟動虛擬環境 (Windows)
venv\Scripts\activate

# 啟動虛擬環境 (macOS/Linux)
source venv/bin/activate
```

### 2. 安裝依賴

```bash
pip install -r requirements.txt
```

### 3. 數據庫配置

編輯 `.env` 文件，配置 MySQL 連接信息：

```
DB_NAME=deerfarm
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
```

### 4. 初始化數據庫

```bash
# 應用遷移
python manage.py migrate

# 創建超級用戶（用於 Django Admin）
python manage.py createsuperuser
```

### 5. 運行開發服務器

```bash
python manage.py runserver
```

服務器將在 `http://localhost:8000` 運行。

## API 端點

- `/api/deer/` - 鹿隻管理
- `/api/products/` - 產品管理
- `/api/customers/` - 客戶管理
- `/api/sales/` - 銷售訂單
- `/api/bloodlines/` - 血統管理

## 使用示例

### 獲取所有鹿隻
```bash
curl http://localhost:8000/api/deer/
```

### 搜索鹿隻
```bash
curl "http://localhost:8000/api/deer/search/?q=0001"
```

### 創建新客戶
```bash
curl -X POST http://localhost:8000/api/customers/ \
  -H "Content-Type: application/json" \
  -d '{"name":"張三","phone":"0912345678","address":"台北市"}'
```

## 管理介面

訪問 `http://localhost:8000/admin/` 使用超級用戶登錄進行數據管理。

## 開發

### 運行測試

```bash
python manage.py test
```

### 創建新的遷移

```bash
python manage.py makemigrations
python manage.py migrate
```

## 部署

詳見 DEPLOYMENT.md

## 許可證

MIT License
