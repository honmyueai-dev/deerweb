#!/bin/bash
# 完整啟動腳本 - 同時啟動前後端 (macOS/Linux)

echo "🚀 Starting DeerWeb (Full Stack)..."
echo ""

# 檢查依賴工具
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 is not installed. Please install it first."
        exit 1
    fi
}

check_command python3
check_command node
check_command npm

# 啟動後端
echo "🔙 Starting Backend..."
(
    cd "$(dirname "$0")/backend"
    python3 -m venv venv 2>/dev/null || true
    source venv/bin/activate
    pip install -r requirements.txt > /dev/null
    cp .env.example .env 2>/dev/null || true
    python manage.py migrate > /dev/null 2>&1 || true
    python manage.py runserver &
    BACKEND_PID=$!
    echo "✅ Backend started (PID: $BACKEND_PID)"
)

sleep 2

# 啟動前端
echo "🔜 Starting Frontend..."
(
    cd "$(dirname "$0")/frontend"
    npm install > /dev/null 2>&1
    npm run dev &
    FRONTEND_PID=$!
    echo "✅ Frontend started (PID: $FRONTEND_PID)"
)

echo ""
echo "🎉 DeerWeb is running!"
echo "📌 Frontend: http://localhost:3000"
echo "📌 Backend: http://localhost:8000"
echo "📌 Admin:  http://localhost:8000/admin"
echo ""
echo "Press Ctrl+C to stop both services"

wait
