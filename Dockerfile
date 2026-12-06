# ---- Build stage ----
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# ---- Runtime stage ----
FROM nginx:alpine
# API_BASE_URL is substituted into the nginx config at container startup
ENV API_BASE_URL=http://localhost:8080
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/angular-url-shortener/browser /usr/share/nginx/html
EXPOSE 80
