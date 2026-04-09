#!/bin/bash
# 後端啟動腳本 (macOS/Linux)

set -e

echo "🚀 Starting DeerWeb Backend..."

# 進入後端目錄
cd "$(dirname "$0")/backend"

# 檢查虛擬環境
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# 激活虛擬環境
source venv/bin/activate

# 安裝依賴
if [ ! -f "venv/pyvenv.cfg" ]; then
    echo "📥 Installing dependencies..."
    pip install -r requirements.txt
fi

# 檢查 .env 文件
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file..."
    cp .env.example .env
    echo "Please edit .env and set your database credentials"
fi

# 遷移數據庫
echo "📊 Running migrations..."
python manage.py migrate

# 初始化項目
echo "🔧 Initializing project..."
python init_project.py

# 啟動開發服務器
echo "✅ Starting development server on http://localhost:8000"
python manage.py runserver
