# Koristi službeni Node image
FROM node:18-alpine

# Postavi working directory
WORKDIR /app

# Kopiraj package.json i package-lock.json
COPY package*.json ./

# Instaliraj dependencije
RUN npm install

# Kopiraj ostatak aplikacije
COPY . .

# React dev server port
EXPOSE 3000

# Pokreni aplikaciju
CMD ["npm", "start"]
