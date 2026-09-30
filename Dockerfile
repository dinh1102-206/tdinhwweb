FROM node:20-alpine

# Cài đặt Python3 để chạy module Obfuscator
RUN apk add --no-cache python3 py3-pip && ln -sf /usr/bin/python3 /usr/bin/python

WORKDIR /app

# Copy package config
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Build frontend bundle
RUN npm run build

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

CMD ["npm", "start"]
