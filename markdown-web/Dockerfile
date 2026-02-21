# Stage 1: Build the Vue SPA
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine

# Install gettext for envsubst
RUN apk add --no-cache gettext

# Copy built SPA
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx config template (uses envsubst placeholders)
COPY nginx/default.conf /etc/nginx/templates/default.conf.template

# Entrypoint: substitute env vars into nginx config, then start nginx
CMD ["/bin/sh", "-c", "\
  export NEXTCLOUD_BASIC_AUTH=$(printf '%s:%s' \"$NEXTCLOUD_USER\" \"$NEXTCLOUD_APP_PASSWORD\" | base64 | tr -d '\\n') && \
  export NEXTCLOUD_HOST=$(echo \"$NEXTCLOUD_URL\" | sed 's|https\\?://||') && \
  export NEXTCLOUD_WEBDAV_URL=\"${NEXTCLOUD_URL}/remote.php/dav/files/${NEXTCLOUD_USER}/\" && \
  envsubst '${NEXTCLOUD_WEBDAV_URL} ${NEXTCLOUD_BASIC_AUTH} ${NEXTCLOUD_HOST}' \
    < /etc/nginx/templates/default.conf.template \
    > /etc/nginx/conf.d/default.conf && \
  nginx -g 'daemon off;'"]
