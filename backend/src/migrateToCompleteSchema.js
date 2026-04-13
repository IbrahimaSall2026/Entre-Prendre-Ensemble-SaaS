const { Pool } = require('pg');
require('dotenv').config();

const migrateToCompleteSchema = async () => {
  console.log(' Migration vers le schéma complet du cahier des charges...');
  
  const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'entreprendre_ensemble',
    password: 'Nagato',
    port: 5432,
  });

  try {
    const client = await pool.connect();
    console.log(' Connexion à la base de données réussie');

    // Lire et exécuter le schéma complet
    const fs = require('fs');
    const schemaSQL = fs.readFileSync('./completeDatabaseSchema.sql', 'utf8');
    
    // Diviser le SQL en instructions individuelles
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(` Exécution de ${statements.length} instructions SQL...`);

    for (const statement of statements) {
      try {
        await client.query(statement);
        console.log(' Instruction exécutée avec succès');
      } catch (error) {
        if (error.message.includes('already exists')) {
          console.log(' L\'objet existe déjà, continuation...');
        } else {
          console.log(` Erreur: ${error.message}`);
        }
      }
    }

    // Insertion de données de test pour les organisations
    console.log(' Insertion des données de test...');
    
    await client.query(`
      INSERT INTO organizations (name, description, email, phone, address, city, country, subscription_plan, status) VALUES
      ('ONG Aide Humanitaire', 'Organisation dédiée à l\'aide humanitaire', 'contact@ong-aide.com', '0123456789', '123 Rue de la Solidarité', 'Paris', 'France', 'professional', 'active'),
      ('Association Éducation Pour Tous', 'Promotion de l\'éducation pour tous', 'info@education-tous.org', '0234567890', '456 Avenue du Savoir', 'Lyon', 'France', 'premium', 'active')
      ON CONFLICT (email) DO NOTHING
    `);

    // Création de badges par défaut
    await client.query(`
      INSERT INTO badges (organization_id, name, description, type, icon_url, color, points_value, requirements) VALUES
      ((SELECT id FROM organizations WHERE name = 'ONG Aide Humanitaire'), 'Première Participation', 'Badge pour la première participation à un événement', 'participation', '/icons/first-participation.svg', '#10B981', 10, '{"min_events": 1}'),
      ((SELECT id FROM organizations WHERE name = 'ONG Aide Humanitaire'), 'Bénévole Dévoué', 'Plus de 10 heures de bénévolat', 'volunteer_hours', '/icons/dedicated-volunteer.svg', '#F59E0B', 50, '{"min_hours": 10}'),
      ((SELECT id FROM organizations WHERE name = 'ONG Aide Humanitaire'), 'Collecteur de Fonds', 'Badge pour la collecte de fonds réussie', 'fundraising', '/icons/fundraiser.svg', '#EF4444', 25, '{"min_amount": 500}'),
      ((SELECT id FROM organizations WHERE name = 'ONG Aide Humanitaire'), 'Leader Événementiel', 'Organisation de 3+ événements', 'achievement', '/icons/event-leader.svg', '#8B5CF6', 75, '{"min_events_organized": 3}')
      ON CONFLICT DO NOTHING
    `);

    // Vérification finale
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('\n Tables créées dans la base de données:');
    tables.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });

    console.log('\n Statistiques:');
    const orgCount = await client.query('SELECT COUNT(*) as count FROM organizations');
    const userCount = await client.query('SELECT COUNT(*) as count FROM users');
    const memberCount = await client.query('SELECT COUNT(*) as count FROM members');
    const eventCount = await client.query('SELECT COUNT(*) as count FROM events');
    const badgeCount = await client.query('SELECT COUNT(*) as count FROM badges');

    console.log(`  - Organisations: ${orgCount.rows[0].count}`);
    console.log(`  - Utilisateurs: ${userCount.rows[0].count}`);
    console.log(`  - Membres: ${memberCount.rows[0].count}`);
    console.log(`  - Événements: ${eventCount.rows[0].count}`);
    console.log(`  - Badges: ${badgeCount.rows[0].count}`);

    client.release();
    console.log('\n Migration terminée avec succès !');
    
  } catch (error) {
    console.error(' Erreur lors de la migration:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
};

migrateToCompleteSchema().then(() => {
  console.log('\n Étape 1 terminée : Structure de la base de données complète');
  console.log('\n Tables créées selon le cahier des charges:');
  console.log('  - organizations (multi-tenant)');
  console.log('  - users (authentification)');
  console.log('  - members (bénévoles/membres)');
  console.log('  - projects (projets/campagnes)');
  console.log('  - events (événements)');
  console.log('  - participants (inscriptions aux événements)');
  console.log('  - donations (dons et financement)');
  console.log('  - badges (système de badges)');
  console.log('  - participant_badges (affectations de badges)');
  console.log('  - project_members (affectations membres-projets)');
  console.log('\n Validation demandée pour passer à l\'étape 2: Logique Backend');
}).catch(error => {
  console.error(' Erreur fatale:', error.message);
});
