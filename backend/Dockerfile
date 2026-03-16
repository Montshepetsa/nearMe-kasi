# NearMe Kasi API — deployable on Huawei Cloud (e.g. ECS, CCE)
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY index.js ./

EXPOSE 4000

ENV NODE_ENV=production
ENV PORT=4000

CMD ["node", "index.js"]
