FROM node:22-alpine

RUN npm install -g pnpm@9.15.9

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

# frozen: build exactly the patched versions in the lockfile, never older ones
RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm build && chown -R node:node /app/.next

USER node

EXPOSE 3000

CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
