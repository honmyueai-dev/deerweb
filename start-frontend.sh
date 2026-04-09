#!/bin/bash
# 前端啟動腳本 (macOS/Linux)

set -e

echo "🚀 Starting DeerWeb Frontend..."

# 進入前端目錄
cd "$(dirname "$0")/frontend"

# 檢查 node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# 啟動開發服務器
echo "✅ Starting development server on http://localhost:3000"
npm run dev
