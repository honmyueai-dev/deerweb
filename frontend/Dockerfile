FROM node:18-alpine

WORKDIR /app

# 複製 package 文件
COPY package.json package-lock.json ./

# 安裝依賴
RUN npm ci

# 複製應用代碼
COPY . .

# 暴露端口
EXPOSE 3000

# 開發模式啟動
CMD ["npm", "run", "dev"]
