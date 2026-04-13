const { testConnection, createTables, closeConnection } = require('./database');

async function main() {
  console.log('🚀 Démarrage du test de connexion PostgreSQL...');
  
  try {
    // Test de connexion
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('❌ Échec de connexion à PostgreSQL');
      process.exit(1);
    }

    // Création des tables
    console.log('🏗️  Création des tables...');
    const tablesCreated = await createTables();
    
    if (!tablesCreated) {
      console.error('❌ Échec de la création des tables');
      process.exit(1);
    }

    // Test de requête simple
    console.log('📊 Test de requête...');
    const { query } = require('./database');
    const result = await query('SELECT COUNT(*) as count FROM membres');
    console.log(`✅ ${result.rows[0].count} membre(s) trouvé(s) dans la base`);

    console.log('🎉 Tous les tests réussis !');
    console.log('📊 Base de données "entreprendre_ensemble" prête à être utilisée');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    process.exit(1);
  } finally {
    await closeConnection();
  }
}

main();
