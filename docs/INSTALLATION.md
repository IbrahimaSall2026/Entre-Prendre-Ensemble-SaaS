# Guide d'Installation - Entreprendre Ensemble

## Prérequis

- Node.js 18+ 
- Docker et Docker Compose
- Git

## Installation Rapide avec Docker

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd entreprendre-ensemble
   ```

2. **Configurer les variables d'environnement**
   ```bash
   cp .env.example .env
   # Éditer le fichier .env avec vos configurations
   ```

3. **Lancer l'application**
   ```bash
   docker-compose up -d
   ```

4. **Accéder à l'application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## Installation Manuelle

### Backend

1. **Installer les dépendances**
   ```bash
   cd backend
   npm install
   ```

2. **Configurer la base de données**
   - Installer PostgreSQL 15+
   - Créer la base de données `entreprendre_ensemble`
   - Exécuter le script d'initialisation:
     ```bash
     psql -d entreprendre_ensemble -f ../database/init.sql
     ```

3. **Configurer les variables d'environnement**
   ```bash
   cp ../.env.example .env
   # Adapter les variables pour le backend
   ```

4. **Démarrer le serveur**
   ```bash
   npm run dev
   ```

### Frontend

1. **Installer les dépendances**
   ```bash
   cd frontend
   npm install
   ```

2. **Démarrer l'application**
   ```bash
   npm run dev
   ```

## Structure du Projet

```
entreprendre-ensemble/
├── backend/                 # API Node.js/Express
│   ├── src/
│   │   ├── models/         # Modèles de données
│   │   ├── routes/         # Routes API
│   │   └── index.js       # Point d'entrée
│   ├── package.json
│   └── Dockerfile
├── frontend/               # Application React.js
│   ├── src/
│   │   ├── components/     # Composants React
│   │   ├── pages/         # Pages de l'application
│   │   ├── stores/        # États globaux (Zustand)
│   │   └── main.tsx       # Point d'entrée
│   ├── package.json
│   └── Dockerfile
├── database/               # Scripts de base de données
│   └── init.sql
├── docker-compose.yml      # Configuration Docker
├── .env.example          # Variables d'environnement
└── README.md
```

## Fonctionnalités Principales

- **Gestion des organisations**: Création et gestion des ONG
- **Gestion des membres**: Administration des membres et bénévoles
- **Gestion des projets**: Suivi des projets et campagnes
- **Gestion des dons**: Traitement des dons et paiements
- **Tableau de bord**: Statistiques et analyses
- **Authentification**: Sécurité JWT multi-organisation

## API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Organisations
- `GET /api/organizations` - Lister les organisations
- `POST /api/organizations` - Créer une organisation
- `GET /api/organizations/:id` - Détails d'une organisation
- `PUT /api/organizations/:id` - Mettre à jour
- `DELETE /api/organizations/:id` - Supprimer

### Membres
- `GET /api/members` - Lister les membres
- `POST /api/members` - Ajouter un membre
- `GET /api/members/:id` - Détails d'un membre
- `PUT /api/members/:id` - Mettre à jour
- `DELETE /api/members/:id` - Supprimer

### Projets
- `GET /api/projects` - Lister les projets
- `POST /api/projects` - Créer un projet
- `GET /api/projects/:id` - Détails d'un projet
- `PUT /api/projects/:id` - Mettre à jour
- `DELETE /api/projects/:id` - Supprimer

### Dons
- `GET /api/donations` - Lister les dons
- `POST /api/donations` - Créer un don
- `GET /api/donations/stats/summary` - Statistiques des dons

### Tableau de bord
- `GET /api/dashboard/overview` - Vue d'ensemble
- `GET /api/dashboard/stats` - Statistiques détaillées

## Développement

### Scripts utiles

```bash
# Installation de toutes les dépendances
npm run setup

# Démarrage en mode développement
npm run dev

# Build de production
npm run build

# Tests
npm run test

# Docker
npm run docker:up    # Démarrer les conteneurs
npm run docker:down  # Arrêter les conteneurs
```

### Variables d'environnement

Copier `.env.example` vers `.env` et configurer:

- `DATABASE_URL`: Chaîne de connexion PostgreSQL
- `JWT_SECRET`: Clé secrète pour JWT
- `SMTP_*`: Configuration email (optionnel)
- `VITE_API_URL`: URL de l'API pour le frontend

## Déploiement

### Production avec Docker

1. **Build des images**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```

2. **Déploiement**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Sécurité

- Changer le `JWT_SECRET` en production
- Utiliser HTTPS
- Configurer le firewall
- Mettre à jour régulièrement les dépendances

## Support

Pour toute question ou problème, veuillez consulter la documentation ou contacter l'équipe de développement.
