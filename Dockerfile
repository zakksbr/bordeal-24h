FROM node:24-alpine
WORKDIR /app
# Copie des fichiers de dépendances
COPY package*.json ./
# Installation des paquets
RUN npm ci
# Copie du reste du code
COPY . .
# Construction de l'application Next.js
RUN npm run build
# La base SQLite et les photos sont dans /app/data (volume dans docker-compose)
ENV NODE_ENV=production
VOLUME ["/app/data"]
# Exposition du port interne de Next.js
EXPOSE 3000
# Commande de lancement
CMD ["npm", "start"]
