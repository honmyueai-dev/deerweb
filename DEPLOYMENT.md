# DeerWeb 部署指南

## 📋 預置要求

- Ubuntu 20.04+ 或其他 Linux 發行版
- Docker 和 Docker Compose
- 域名（可選）
- SSL 證書（可選，用於 HTTPS）

## 🚀 服務器部署

### 1. 準備服務器

```bash
# 更新系統
sudo apt update && sudo apt upgrade -y

# 安裝 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安裝 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 將用戶添加到 docker 組（可選，避免 sudo）
sudo usermod -aG docker $USER
```

### 2. 部署應用

```bash
# 克隆或上傳項目
cd /var/www
sudo git clone <repository-url> deerweb
cd deerweb

# 構建和啟動
sudo docker-compose up -d

# 檢查服務狀態
sudo docker-compose ps

# 查看日誌
sudo docker-compose logs -f
```

### 3. 初始化數據庫

```bash
# 執行遷移
sudo docker-compose exec backend python manage.py migrate

# 創建超級用戶
sudo docker-compose exec backend python manage.py createsuperuser

# 收集靜態文件
sudo docker-compose exec backend python manage.py collectstatic --noinput
```

## 🔒 Nginx 反向代理（可選）

創建 `/etc/nginx/sites-available/deerweb` 配置文件：

```nginx
upstream backend {
    server 127.0.0.1:8000;
}

upstream frontend {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # 後端 API
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Admin
    location /admin/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 前端
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

啟用配置：

```bash
sudo ln -s /etc/nginx/sites-available/deerweb /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 🔐 SSL 証書配置

使用 Let's Encrypt 獲取免費 SSL 証書：

```bash
# 安裝 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 獲取證書
sudo certbot certonly --nginx -d your-domain.com

# 自動更新
sudo systemctl enable certbot.timer
```

## 🔧 生產環境配置

編輯 `backend/.env`：

```env
DEBUG=False
SECRET_KEY=your-super-secret-key-change-this
ALLOWED_HOSTS=your-domain.com,www.your-domain.com

# 數據庫
DB_HOST=db
DB_NAME=deerfarm_prod
DB_USER=deerfarm_user
DB_PASSWORD=strong-password

# CORS
CORS_ALLOWED_ORIGINS=https://your-domain.com

# 郵件配置（用於通知）
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

## 📊 數據庫備份

```bash
# 定期備份（每天凌晨 2 點）
# 添加到 crontab: crontab -e

0 2 * * * docker-compose -f /var/www/deerweb/docker-compose.yml exec -T db mysqldump -uroot -p$DB_PASSWORD deerfarm > /backup/deerfarm-$(date +\%Y\%m\%d).sql
```

## 🔍 監控和日誌

```bash
# 查看日誌
sudo docker-compose logs [-f] [service]

# 查看特定服務日誌
sudo docker-compose logs -f backend
sudo docker-compose logs -f frontend

# 檢查磁盤使用
df -h

# 檢查 Docker 資源使用
docker stats
```

## 🔄 更新應用

```bash
# 拉取最新代碼
cd /var/www/deerweb
git pull origin main

# 重建容器
sudo docker-compose down
sudo docker-compose build
sudo docker-compose up -d

# 運行遷移
sudo docker-compose exec backend python manage.py migrate
```

## 📈 性能優化

### 1. 啟用 Gzip 壓縮

在 Nginx 配置中添加：

```nginx
gzip on;
gzip_types text/plain text/css text/javascript application/json;
gzip_min_length 1000;
```

### 2. 緩存靜態文件

```nginx
location ~* ^/static/(.*) {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### 3. 數據庫連接池

在 `settings.py` 中配置：

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'CONN_MAX_AGE': 600,
    }
}
```

## 🚨 監控告警

### 使用 Uptime Kuma 進行監控

```bash
# 訪問服務健康狀態
curl http://localhost:8000/api/health/
```

## 🔗 有用的命令

```bash
# 重啟服務
sudo docker-compose restart

# 停止服務
sudo docker-compose down

# 查看容器
sudo docker-compose ps

# 進入容器終端
sudo docker-compose exec backend bash

# 查看資源使用情況
docker system df

# 清理閒置資源
docker system prune -a
```

## 🆘 故障排除

### 無法連接到數據庫

```bash
# 檢查數據庫服務
sudo docker-compose ps db

# 查看數據庫日誌
sudo docker-compose logs db

# 重啟數據庫
sudo docker-compose restart db
```

### 前端無法加載

```bash
# 檢查前端服務
sudo docker-compose logs frontend

# 檢查端口占用
sudo netstat -tuln | grep 3000
```

### 磁盤空間已滿

```bash
# 清理 Docker 鏡像
docker image prune -a

# 清理舊日誌
sudo journalctl --vacuum=10d
```

## 📞 支持

遇到問題？查看日誌並檢查配置文件。

---

**最後更新**: 2024年4月8日
