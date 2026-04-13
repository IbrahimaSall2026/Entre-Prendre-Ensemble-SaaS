const { Pool } = require('pg');
require('dotenv').config();

// Configuration alternative pour contourner les problèmes d'authentification
const setupDatabase = async () => {
  console.log('🚀 Configuration de la base de données PostgreSQL...');
  
  // Test avec différentes configurations
  const configs = [
    {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: 'postgres', // Base de données par défaut
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
    },
    {
      user: 'postgres',
      host: 'localhost',
      database: 'postgres',
      password: 'Nagato',
      port: 5432,
    }
  ];

  let pool = null;
  let connectedConfig = null;

  // Tester chaque configuration
  for (const config of configs) {
    try {
      console.log(`🔍 Test de connexion avec: ${config.user}@${config.host}:${config.port}/${config.database}`);
      pool = new Pool(config);
      const client = await pool.connect();
      console.log('✅ Connexion réussie !');
      client.release();
      connectedConfig = config;
      break;
    } catch (error) {
      console.log(`❌ Échec: ${error.message}`);
      if (pool) await pool.end();
    }
  }

  if (!connectedConfig) {
    console.error('❌ Impossible de se connecter à PostgreSQL');
    console.log('\n📋 Solutions possibles:');
    console.log('1. Vérifiez que PostgreSQL est installé et démarré');
    console.log('2. Vérifiez le mot de passe de l\'utilisateur postgres');
    console.log('3. Essayez de vous connecter avec pgAdmin ou DBeaver');
    console.log('4. Vérifiez que le port 5432 est bien celui de PostgreSQL');
    return false;
  }

  // Création de la base de données si nécessaire
  try {
    console.log('🏗️  Création de la base de données entreprendre_ensemble...');
    await pool.query('CREATE DATABASE entreprendre_ensemble');
    console.log('✅ Base de données créée');
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('✅ Base de données existe déjà');
    } else {
      console.log('⚠️  Erreur lors de la création:', error.message);
    }
  }

  // Fermeture de la connexion initiale
  await pool.end();

  // Connexion à la base de données cible
  const targetConfig = {
    ...connectedConfig,
    database: 'entreprendre_ensemble'
  };

  try {
    console.log('🔗 Connexion à la base de données entreprendre_ensemble...');
    pool = new Pool(targetConfig);
    const client = await pool.connect();
    console.log('✅ Connexion à la base de données cible réussie');
    client.release();

    // Création des tables
    await createTables(pool);
    
    console.log('🎉 Configuration terminée avec succès !');
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la connexion à la base cible:', error.message);
    return false;
  }
};

const createTables = async (pool) => {
  console.log('🏗️  Création des tables...');
  
  const tables = [
    `CREATE TABLE IF NOT EXISTS membres (
      id SERIAL PRIMARY KEY,
      nom VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      role VARCHAR(50) DEFAULT 'membre' CHECK (role IN ('president', 'tresorier', 'secretaire', 'membre', 'benevole')),
      telephone VARCHAR(20),
      adresse TEXT,
      date_naissance DATE,
      date_inscription DATE DEFAULT CURRENT_DATE,
      statut VARCHAR(20) DEFAULT 'actif' CHECK (statut IN ('actif', 'inactif', 'resilie')),
      competences TEXT[],
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS evenements (
      id SERIAL PRIMARY KEY,
      nom VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      date_evenement DATE NOT NULL,
      heure_evenement TIME,
      lieu VARCHAR(255),
      type_evenement VARCHAR(50) DEFAULT 'autre' CHECK (type_evenement IN ('reunion', 'formation', 'benevolat', 'fundraising', 'autre')),
      statut VARCHAR(20) DEFAULT 'planifie' CHECK (statut IN ('planifie', 'en_cours', 'termine', 'annule')),
      capacite_max INTEGER,
      organisateur_id INTEGER REFERENCES membres(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS inscriptions (
      id SERIAL PRIMARY KEY,
      membre_id INTEGER NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
      evenement_id INTEGER NOT NULL REFERENCES evenements(id) ON DELETE CASCADE,
      date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      statut VARCHAR(20) DEFAULT 'inscrit' CHECK (statut IN ('inscrit', 'confirme', 'annule', 'present', 'absent')),
      commentaires TEXT,
      UNIQUE(membre_id, evenement_id)
    )`
  ];

  for (const tableSQL of tables) {
    try {
      await pool.query(tableSQL);
      console.log('✅ Table créée avec succès');
    } catch (error) {
      console.log('⚠️  Erreur lors de la création de table:', error.message);
    }
  }

  // Création des index
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_membres_email ON membres(email)',
    'CREATE INDEX IF NOT EXISTS idx_membres_statut ON membres(statut)',
    'CREATE INDEX IF NOT EXISTS idx_evenements_date ON evenements(date_evenement)',
    'CREATE INDEX IF NOT EXISTS idx_evenements_statut ON evenements(statut)',
    'CREATE INDEX IF NOT EXISTS idx_inscriptions_membre ON inscriptions(membre_id)',
    'CREATE INDEX IF NOT EXISTS idx_inscriptions_evenement ON inscriptions(evenement_id)'
  ];

  for (const indexSQL of indexes) {
    try {
      await pool.query(indexSQL);
    } catch (error) {
      console.log('⚠️  Erreur lors de la création d\'index:', error.message);
    }
  }

  // Insertion de données de test
  try {
    await pool.query(`
      INSERT INTO membres (nom, email, role, telephone, statut) VALUES
      ('Jean Dupont', 'jean.dupont@email.com', 'president', '0612345678', 'actif'),
      ('Marie Martin', 'marie.martin@email.com', 'tresorier', '0623456789', 'actif'),
      ('Pierre Bernard', 'pierre.bernard@email.com', 'secretaire', '0634567890', 'actif'),
      ('Sophie Petit', 'sophie.petit@email.com', 'membre', '0645678901', 'actif')
      ON CONFLICT (email) DO NOTHING
    `);
    console.log('✅ Données de test insérées');
  } catch (error) {
    console.log('⚠️  Erreur lors de l\'insertion des données:', error.message);
  }
};

// Lancement du setup
setupDatabase().then(success => {
  if (success) {
    console.log('\n🎯 Étapes suivantes:');
    console.log('1. Intégrer ce module dans votre application backend');
    console.log('2. Créer les routes API pour les membres, événements et inscriptions');
    console.log('3. Développer les composants frontend correspondants');
    console.log('\n✅ Base de données PostgreSQL prête pour Entreprendre Ensemble !');
  } else {
    console.log('\n❌ Veuillez résoudre les problèmes de connexion avant de continuer');
  }
}).catch(error => {
  console.error('❌ Erreur fatale:', error.message);
});
