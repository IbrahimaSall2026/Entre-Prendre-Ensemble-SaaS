# Guide d'Installation PostgreSQL pour Entreprendre Ensemble

## Étape 1: Installation de PostgreSQL sur Windows

### Option A: Téléchargement direct (Recommandé)
1. Téléchargez PostgreSQL depuis le site officiel: https://www.postgresql.org/download/windows/
2. Choisissez la version 15 ou supérieure
3. Lancez l'installateur et suivez les étapes:
   - Mot de passe postgres: `postgres123` (important pour la configuration)
   - Port: 5432 (par défaut)
   - Cochez l'option "Install Stack Builder" si souhaité

### Option B: Via Chocolatey (si installé)
```bash
choco install postgresql
```

### Option C: Via Docker (si Docker installé)
```bash
docker run --name postgres-entreprendre -e POSTGRES_PASSWORD=postgres123 -e POSTGRES_DB=entreprendre_ensemble -p 5432:5432 -d postgres:15
```

## Étape 2: Vérification de l'installation

Ouvrez une nouvelle invite de commande et exécutez:
```bash
psql -U postgres -h localhost -p 5432 -c "SELECT version();"
```

## Étape 3: Création de la base de données

Une fois PostgreSQL installé, exécutez:
```bash
psql -U postgres -h localhost -c "CREATE DATABASE entreprendre_ensemble;"
```

## Étape 4: Configuration du projet

Le fichier `.env` est déjà configuré avec:
```
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/entreprendre_ensemble
```

## Étape 5: Initialisation des tables

Après avoir créé la base de données, exécutez:
```bash
psql -U postgres -h localhost -d entreprendre_ensemble -f database/init.sql
```

## Étape 6: Test de connexion

Redémarrez le serveur backend pour tester la connexion:
```bash
cd backend
npm run dev
```

## Dépannage

### Problème: "psql n'est pas reconnu"
- Ajoutez le chemin de PostgreSQL au PATH Windows
- Chemin typique: `C:\Program Files\PostgreSQL\15\bin`

### Problème: "Connexion refusée"
- Vérifiez que le service PostgreSQL est démarré
- Vérifiez le port 5432
- Vérifiez le mot de passe postgres

### Problème: "Base de données n'existe pas"
- Exécutez la commande de création de l'étape 3
- Vérifiez les permissions de l'utilisateur postgres

## Configuration Alternative

Si vous préférez ne pas installer PostgreSQL localement, vous pouvez utiliser:
- **Supabase**: Service PostgreSQL gratuit avec interface web
- **Neon**: Base de données PostgreSQL serverless
- **Railway**: Platform avec PostgreSQL intégré

Pour ces services, mettez à jour le `DATABASE_URL` dans votre fichier `.env`.
