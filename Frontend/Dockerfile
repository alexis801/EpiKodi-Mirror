FROM node:24-bookworm-slim

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 5174

CMD ["npm", "run", "dev"]
