# Container image for the nightly batch job (Cloud Run Jobs / Cloud Scheduler target).
# TODO: copy package.json + pnpm-lock.yaml, enable Corepack, `pnpm install --frozen-lockfile`, build, CMD to node dist or `pnpm exec ts-node` entry.

FROM node:22-alpine
WORKDIR /app
# COPY and RUN steps to be added when build pipeline is defined.
CMD ["node", "-e", "console.log('nightly job placeholder')"]
