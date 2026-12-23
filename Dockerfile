# syntax=docker/dockerfile:1
# check=error=true

FROM --platform=$BUILDPLATFORM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS builder

WORKDIR /app/frontend

RUN npm install --global pnpm

COPY frontend/package.json frontend/pnpm-lock.yaml frontend/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY frontend/ ./
RUN pnpm build

FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime

USER root

COPY --chown=101:0 --chmod=664 docker/nginx/default.conf /etc/nginx/conf.d/default.conf
RUN rm -rf /usr/share/nginx/html/* /tmp/* /var/tmp/* \
  && rm -f /sbin/apk /usr/sbin/apk /usr/bin/apk /var/log/apk.log
COPY --chown=101:0 --from=builder /app/frontend/dist/ /usr/share/nginx/html/
COPY --chown=101:0 LICENSE NOTICE /usr/share/nginx/html/

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

USER 101
