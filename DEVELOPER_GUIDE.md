# DeerWeb 開發者指南

## 🛠️ 開發環境设置

### 前端開發環境

#### IDE 推薦設置 (VS Code)

創建 `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "javascript.format.enable": true,
  "javascript.validate.enable": true,
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[jsx]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

推薦擴展:
- ES7+ React/Redux/React-Native snippets
- Prettier
- ESLint

### 後端開發環境

#### IDE 推薦設置 (VS Code)

創建 `.vscode/settings.json`:

```json
{
  "python.defaultInterpreterPath": "${workspaceFolder}/venv/bin/python",
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "python.formatting.provider": "black",
  "python.formatting.blackArgs": ["--line-length=100"],
  "[python]": {
    "editor.formatOnSave": true,
    "editor.defaultFormatter": "ms-python.python"
  }
}
```

推薦擴展:
- Python
- Django
- Rest Client

## 📝 代碼規範

### Python 代碼規範

遵循 PEP 8:

```python
# 函數應有文檔字符串
def add_deer(form_data):
    """新增鹿隻記錄"""
    pass

# 類應有文檔字符串
class Deer(models.Model):
    """鹿隻模型"""
    deer_no = models.CharField('鹿編號', max_length=50)
```

### JavaScript/React 代碼規範

```javascript
// 使用功能組件
function DeerList() {
  // 組件邏輯
  return <div>...</div>
}

// 使用 hooks
const [data, setData] = useState([])
useEffect(() => {
  // 副作用
}, [])

// API 調用應放在 services 目錄
import { deerService } from '@/services'
```

## 🧪 測試

### 後端測試

```bash
# 運行所有測試
python manage.py test

# 運行特定應用測試
python manage.py test deerfarm_api

# 運行特定測試類
python manage.py test deerfarm_api.tests.DeerTestCase

# 生成覆蓋率報告
coverage run --source='.' manage.py test
coverage report
```

### 前端測試

```bash
# 設置測試環境（可選）
npm install --save-dev vitest @testing-library/react

# 運行測試
npm run test
```

## 📦 依賴管理

### 後端

```bash
# 添加新依賴
pip install package-name
pip freeze > requirements.txt

# 更新依賴
pip install --upgrade package-name
```

### 前端

```bash
# 添加新 npm 包
npm install package-name

# 更新依賴
npm update

# 檢查過時包
npm outdated
```

## 🔄 工作流程

### 開發新功能

1. 建立後端 Model 和 API
2. 測試 API 端點
3. 建立前端組件
4. 集成並測試

### 提交代碼

```bash
# 建立特性分支
git checkout -b feature/新功能

# 提交變更
git add .
git commit -m "feat: 描述新功能"

# 推送到遠程
git push origin feature/新功能

# 建立 Pull Request
```

## 📊 數據庫遷移

### 建立新遷移

```bash
# 修改 models.py 後
python manage.py makemigrations

# 查看 SQL
python manage.py sqlmigrate deerfarm_api 0001

# 應用遷移
python manage.py migrate
```

### 回滾遷移

```bash
# 查看遷移歷史
python manage.py showmigrations

# 回滾到前一個版本
python manage.py migrate deerfarm_api 0001
```

## 🔍 調試

### Django 調試

```python
# 使用 pdb
import pdb; pdb.set_trace()

# 或使用 ipdb（更好的界面）
import ipdb; ipdb.set_trace()
```

### React 調試

```javascript
// 使用 console
console.log('值:', value)

// 使用 debugger
debugger

// React Dev Tools (Chrome/Firefox 擴展)
```

## 🌐 環境變量

### 後端

在 `.env` 中定義敏感信息：

```env
SECRET_KEY=your-secret-key
DEBUG=False
DATABASE_URL=mysql://user:pass@localhost/db
```

### 前端

創建 `.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

## 🚀 構建和部署

### 前端構建

```bash
# 開發構建
npm run build

# 預覽構建結果
npm run preview

# 生產構建（帶優化）
npm run build -- --mode production
```

### 後端部署

```bash
# 生成靜態文件
python manage.py collectstatic --noinput

# 編譯 Python 文件
python -m compileall .
```

## 📚 有用的工具

### 後端工具

- **Django Shell Plus**: `pip install django-extensions`
- **Django Debug Toolbar**: `pip install django-debug-toolbar`
- **Coverage**: `pip install coverage`

### 前端工具

- **React DevTools**: Chrome/Firefox 擴展
- **Redux DevTools**: State 管理調試
- **Vite Plugin Inspect**: 檢查 Vite 配置

## 🔗 常用命令速查表

| 任務 | 命令 |
|------|------|
| 啟動後端 | `python manage.py runserver` |
| 啟動前端 | `npm run dev` |
| 遷移數據庫 | `python manage.py migrate` |
| 建立超級用戶 | `python manage.py createsuperuser` |
| 運行測試 | `python manage.py test` |
| 構建前端 | `npm run build` |
| 清理緩存 | `python manage.py clear_cache` |

## 📞 常見問題

### Q: 如何本地運行整個應用？
A: 使用 `start.bat` (Windows) 或 `start.sh` (macOS/Linux)

### Q: 如何修改數據庫架構？
A: 修改 `models.py` → 運行 `makemigrations` → 運行 `migrate`

### Q: 如何添加新的 API 端點？
A: 在 `views.py` 中添加 ViewSet → 在 `urls.py` 中註冊路由

### Q: 前端如何調用後端 API？
A: 使用 `services/index.js` 中的方法

## 🎯 最佳實踐

1. **代碼分離**: Business Logic → Views/Services → Components
2. **命名規範**: 使用清晰的、符合規範的名稱
3. **文檔**: 為複雜的函數和組件添加文檔
4. **測試**: 重要功能應有測試覆蓋
5. **版本控制**: 頻繁提交，保持清晰的提交信息
6. **性能**: 使用工具調查並優化性能瓶頸

---

**最後更新**: 2024年4月8日
