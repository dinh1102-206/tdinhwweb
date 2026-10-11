FROM node:20-alpine

# Cài đặt Python3 để chạy module Obfuscator
RUN apk add --no-cache python3 && ln -sf /usr/bin/python3 /usr/bin/python

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy package config
COPY package*.json ./
RUN npm install --no-audit --no-fund

# Copy application code (xem .dockerignore: .env và data/ không được copy vào image)
COPY . .

# Build frontend bundle
RUN npm run build

# Thư mục dữ liệu + upload cần ghi được, và chạy bằng user không phải root
RUN mkdir -p /app/data /app/public/uploads && chown -R node:node /app
USER node

EXPOSE 3000

CMD ["npm", "start"]
