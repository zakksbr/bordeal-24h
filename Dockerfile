FROM node:20-alpine
WORKDIR /app
# Copie des fichiers de dépendances
COPY package*.json ./
# Installation des paquets
RUN npm install
# Copie du reste du code
COPY . .
# Construction de l'application Next.js
RUN npm run build
# Exposition du port interne de Next.js
EXPOSE 3000
# Commande de lancement
CMD ["npm", "start"]
