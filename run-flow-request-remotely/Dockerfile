FROM denoland/deno:2.9.8

ENV API_KEY=""
ENV MCP_TOKEN_SECRET=""
ENV ENCRYPT_KEY=""
ENV DB_URL=""
ENV QUEUE_DB_URL=""
ENV WEBHOOK_MODE="false"

EXPOSE 8000

WORKDIR /app

COPY . .

RUN deno install

RUN apt-get update && \
    apt-get install -y --no-install-recommends nodejs npm && \
    rm -rf /var/lib/apt/lists/*

# Install Python, curl, and necessary certificates for uv
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    curl \
    ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Install uv & uvx natively from the official Astral repository
ADD https://astral.sh/uv/install.sh /uv-installer.sh
RUN sh /uv-installer.sh && rm /uv-installer.sh

# Expose uvx binaries and set environment variables
ENV PATH="/root/.local/bin:$PATH" \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

# Verify installations
RUN npx --version && uvx --version

# Install Docker CLI (base image is Debian-based, so apk is not available)
COPY --from=docker:cli /usr/local/bin/docker /usr/local/bin/docker

CMD ["deno", "run", "--allow-all", "main.ts"]
