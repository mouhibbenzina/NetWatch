FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache iputils
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
ENV NODE_ENV=production
CMD ["npm", "start"]
