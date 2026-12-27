# The version must match "@playwright/test" in package-lock.json, because the image contains the browsers.
FROM mcr.microsoft.com/playwright:v1.66.1-noble

# A virtual screen (xvfb), a small window manager, and noVNC to watch that screen in a browser tab.
RUN apt-get update \
  && apt-get install -y --no-install-recommends xvfb fluxbox x11vnc novnc websockify \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Packages are installed again only when these two files change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Windows line endings would stop the script from starting.
RUN sed -i 's/\r$//' docker/run-tests.sh && chmod +x docker/run-tests.sh

ENTRYPOINT ["/app/docker/run-tests.sh"]
