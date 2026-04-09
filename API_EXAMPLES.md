# API 使用示例

此文件包含 DeerWeb API 的常見使用示例。

## 認證

目前版本不需要認證。生產環境應添加 JWT 或 Token 認證。

## 基本 URL

```
http://localhost:8000/api
```

## 鹿隻管理 API

### 獲取所有鹿隻

```bash
curl http://localhost:8000/api/deer/
```

**Query 參數:**
- `page` - 頁碼 (默認: 1)
- `limit` - 每頁數量 (默認: 20)
- `search` - 搜索關鍵字
- `gender` - 性別篩選 (M/F)
- `farm_name` - 牧場名稱篩選

### 搜索鹿隻

```bash
curl "http://localhost:8000/api/deer/search/?q=0001"
```

### 獲取單個鹿隻

```bash
curl http://localhost:8000/api/deer/1/
```

### 建立新鹿隻

```bash
curl -X POST http://localhost:8000/api/deer/ \
  -H "Content-Type: application/json" \
  -d '{
    "deer_no": "001",
    "name": "小鹿",
    "gender": "M",
    "farm_name": "東山牧場",
    "birth_date": "2020-01-15",
    "father_no": "00001",
    "mother_no": "00002",
    "note": "這是一隻健康的公鹿"
  }'
```

### 更新鹿隻

```bash
curl -X PUT http://localhost:8000/api/deer/1/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "更新後的名稱",
    "note": "新的備註"
  }'
```

### 刪除鹿隻

```bash
curl -X DELETE http://localhost:8000/api/deer/1/
```

## 產品管理 API

### 獲取所有產品

```bash
curl http://localhost:8000/api/products/
```

**Query 參數:**
- `category` - 按分類篩選 (鹿茸/鹿血/鹿肉/鹿副產品/其他)
- `search` - 搜索產品名稱或編號

### 按分類獲取產品

```bash
curl "http://localhost:8000/api/products/by_category/?category=鹿茸"
```

### 建立產品

```bash
curl -X POST http://localhost:8000/api/products/ \
  -H "Content-Type: application/json" \
  -d '{
    "product_no": "P001",
    "name": "鹿茸",
    "category": "鹿茸",
    "specification": "500g",
    "unit_price": 5000,
    "stock_quantity": 100,
    "note": "高質量鹿茸"
  }'
```

## 客戶管理 API

### 獲取所有客戶

```bash
curl http://localhost:8000/api/customers/
```

### 搜索客戶

```bash
curl "http://localhost:8000/api/customers/search/?q=張三"
```

### 建立客戶

```bash
curl -X POST http://localhost:8000/api/customers/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "張三",
    "phone": "0912345678",
    "address": "台北市中山區",
    "notice": "VIP 客戶"
  }'
```

## 銷售訂單 API

### 獲取所有訂單

```bash
curl http://localhost:8000/api/sales/
```

**Query 參數:**
- `status` - 訂單狀態 (pending/processing/completed/cancelled)
- `customer` - 按客戶篩選

### 建立銷售訂單

```bash
curl -X POST http://localhost:8000/api/sales/ \
  -H "Content-Type: application/json" \
  -d '{
    "customer": 1,
    "total_amount": 15000,
    "status": "pending",
    "note": "大訂單"
  }'
```

### 獲取訂單項目

```bash
curl http://localhost:8000/api/sales/1/items/
```

## 血統管理 API

### 獲取所有血統記錄

```bash
curl http://localhost:8000/api/bloodlines/
```

### 建立血統記錄

```bash
curl -X POST http://localhost:8000/api/bloodlines/ \
  -H "Content-Type: application/json" \
  -d '{
    "deer1": 1,
    "deer2": 2,
    "relationship": "父子關係",
    "note": "純種鹿"
  }'
```

## Python 客戶端示例

### 使用 requests 庫

```python
import requests

BASE_URL = "http://localhost:8000/api"

# 獲取鹿隻列表
response = requests.get(f"{BASE_URL}/deer/")
deer_list = response.json()
print(deer_list)

# 建立新鹿隻
new_deer = {
    "deer_no": "003",
    "name": "小花",
    "gender": "F",
    "farm_name": "東山牧場",
}
response = requests.post(f"{BASE_URL}/deer/", json=new_deer)
print(response.json())

# 更新鹿隻
update_data = {"name": "小花花"}
response = requests.put(f"{BASE_URL}/deer/1/", json=update_data)
print(response.json())

# 刪除鹿隻
response = requests.delete(f"{BASE_URL}/deer/1/")
print(f"Deleted: {response.status_code}")
```

## JavaScript/React 客戶端示例

### 使用 Axios

```javascript
import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000/api'
})

// 獲取鹿隻列表
async function getDeer() {
  const response = await API.get('/deer/')
  return response.data
}

// 建立鹿隻
async function createDeer(data) {
  const response = await API.post('/deer/', data)
  return response.data
}

// 更新鹿隻
async function updateDeer(id, data) {
  const response = await API.put(`/deer/${id}/`, data)
  return response.data
}

// 刪除鹿隻
async function deleteDeer(id) {
  await API.delete(`/deer/${id}/`)
}
```

## 錯誤處理

所有 API 錯誤都返回適當的 HTTP 狀態碼：

| 狀態碼 | 說明 |
|--------|------|
| 200 | 成功 |
| 201 | 建立成功 |
| 400 | 請求錯誤 |
| 404 | 資源不存在 |
| 500 | 服務器錯誤 |

### 錯誤響應示例

```json
{
  "detail": "Not found."
}
```

## 分頁

所有列表端點都使用分頁。響應格式：

```json
{
  "count": 100,
  "next": "http://localhost:8000/api/deer/?page=2",
  "previous": null,
  "results": [...]
}
```

## 搜索和篩選

### 搜索

使用 `search` query 參數搜索：

```bash
curl "http://localhost:8000/api/deer/?search=鹿隻名稱"
```

### 篩選

使用特定字段參數篩選：

```bash
curl "http://localhost:8000/api/deer/?gender=M&farm_name=東山牧場"
```

### 排序

使用 `ordering` 參數排序：

```bash
curl "http://localhost:8000/api/deer/?ordering=-birth_date"
```

---

**更多信息**: 查看 Django REST Framework 文檔
