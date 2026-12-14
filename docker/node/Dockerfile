FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

RUN mkdir -p /app/public /app/storage

COPY . .
