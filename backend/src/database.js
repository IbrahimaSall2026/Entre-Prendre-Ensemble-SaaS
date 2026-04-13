const { Pool } = require('pg');
require('dotenv').config();

// Configuration de la connexion PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  max: 20, // Maximum nombre de connexions
  idleTimeoutMillis: 30000, // Temps avant fermeture des connexions inactives
  connectionTimeoutMillis: 2000, // Temps d'attente pour établir la connexion
});

// Test de connexion
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connexion à PostgreSQL réussie');
    console.log(`📊 Base de données: ${process.env.DB_NAME}`);
    console.log(`🌐 Hôte: ${process.env.DB_HOST}:${process.env.DB_PORT}`);
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion à PostgreSQL:', error.message);
    return false;
  }
};

// Fonction pour exécuter des requêtes SQL
const query = async (text, params) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('📝 Requête exécutée', { text, duration, rows: result.rowCount });
    return result;
  } catch (error) {
    console.error('❌ Erreur de requête:', error.message);
    throw error;
  }
};

// Fonction pour créer les tables
const createTables = async () => {
  try {
    console.log('🏗️  Création des tables...');
    
    // Table membres
    await query(`
      CREATE TABLE IF NOT EXISTS membres (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) DEFAULT 'membre',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table evenements
    await query(`
      CREATE TABLE IF NOT EXISTS evenements (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        date_evenement DATE NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Table inscriptions (liant membres et evenements)
    await query(`
      CREATE TABLE IF NOT EXISTS inscriptions (
        id SERIAL PRIMARY KEY,
        membre_id INTEGER REFERENCES membres(id) ON DELETE CASCADE,
        evenement_id INTEGER REFERENCES evenements(id) ON DELETE CASCADE,
        date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(membre_id, evenement_id)
      )
    `);

    console.log('✅ Tables créées avec succès');
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la création des tables:', error.message);
    return false;
  }
};

// Fermeture propre des connexions
const closeConnection = async () => {
  try {
    await pool.end();
    console.log('🔌 Connexion à PostgreSQL fermée');
  } catch (error) {
    console.error('❌ Erreur lors de la fermeture:', error.message);
  }
};

module.exports = {
  pool,
  query,
  testConnection,
  createTables,
  closeConnection
};
