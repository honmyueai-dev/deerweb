# DeerWeb 免費安全部署（可直接網頁使用）

這份流程會把系統部署成：
- 後端 API：Render（免費 HTTPS）
- 前端網站：Vercel（免費 HTTPS）
- 資料庫：Supabase Postgres（免費）

## 1. 先把程式碼推到 GitHub

1. 建立 GitHub repository（例如 deerweb）。
2. 把目前專案推上去。

## 2. 建立免費資料庫（Supabase）

1. 到 Supabase 建立新專案。
2. 進入 Project Settings -> Database，取得 Connection string（URI）。
3. 複製 `postgresql://...`，等等放到 Render 的 `DATABASE_URL`。

## 3. 部署後端（Render）

1. 到 Render，選 New -> Blueprint。
2. 連接你的 GitHub 專案，選這個 repo。
3. Render 會讀取根目錄的 `render.yaml`。
4. 在環境變數把這些值改成你自己的網域：
   - `ALLOWED_HOSTS`：你的 Render 網域（例如 `deerweb-backend.onrender.com`）
   - `CORS_ALLOWED_ORIGINS`：你的前端網域（例如 `https://deerweb-frontend.vercel.app`）
   - `CSRF_TRUSTED_ORIGINS`：同上
   - `DATABASE_URL`：貼上 Supabase 的 Postgres 連線字串
5. Deploy 完成後，確認健康檢查網址可開：
   - `https://你的-render-網域/api/health/`

## 4. 建立後端管理員帳號

在 Render 後端服務的 Shell 執行：

```bash
python manage.py createsuperuser
```

## 5. 部署前端（Vercel）

1. 到 Vercel，Import Git Repository。
2. Root Directory 選 `frontend`。
3. Environment Variables 新增：
   - `VITE_API_BASE_URL` = `https://你的-render-網域/api`
4. Deploy 完成。

## 6. 安全檢查（一定要做）

1. 前端開站後能正常登入。
2. 開瀏覽器開發者工具，確認 API 都是 `https://`。
3. 後端 `DEBUG=False`（已在 Render 設定）。
4. 用強密碼取代目前弱密碼（例如 admin 不要用 123456）。
5. 只保留必要帳號，停用不用的帳號。

## 7. 之後更新程式

1. 推送到 GitHub。
2. Render / Vercel 會自動重新部署。

## 8. 常見問題

- 前端顯示登入失敗或 401：
  - 檢查 `VITE_API_BASE_URL` 是否正確。
  - 檢查後端是否能開 `.../api/health/`。

- CORS 錯誤：
  - Render 的 `CORS_ALLOWED_ORIGINS`、`CSRF_TRUSTED_ORIGINS` 要與前端網域完全一致（含 https）。

- 資料庫連不上：
  - 檢查 `DATABASE_URL` 是否完整、密碼是否有特殊字元需要 URL encode。
