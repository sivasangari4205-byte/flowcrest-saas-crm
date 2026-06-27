# ---- stage 1: build ----
FROM node:20-alpine AS builder
WORKDIR /app

# Accept build-time API URL (default points to localhost for docker run)
ARG VITE_API_URL=http://localhost:3000/api
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- stage 2: serve with nginx ----
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# SPA routing: unknown paths → index.html
RUN printf 'server {\n\
  listen 80;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / {\n\
    try_files $uri $uri/ /index.html;\n\
  }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
