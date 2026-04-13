-- Script de création des tables pour Entreprendre Ensemble
-- Basé sur le cahier des charges

-- Table des membres
CREATE TABLE IF NOT EXISTS membres (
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
);

-- Table des evenements
CREATE TABLE IF NOT EXISTS evenements (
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
);

-- Table des inscriptions (liant membres et evenements)
CREATE TABLE IF NOT EXISTS inscriptions (
    id SERIAL PRIMARY KEY,
    membre_id INTEGER NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
    evenement_id INTEGER NOT NULL REFERENCES evenements(id) ON DELETE CASCADE,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut VARCHAR(20) DEFAULT 'inscrit' CHECK (statut IN ('inscrit', 'confirme', 'annule', 'present', 'absent')),
    commentaires TEXT,
    UNIQUE(membre_id, evenement_id)
);

-- Index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_membres_email ON membres(email);
CREATE INDEX IF NOT EXISTS idx_membres_statut ON membres(statut);
CREATE INDEX IF NOT EXISTS idx_evenements_date ON evenements(date_evenement);
CREATE INDEX IF NOT EXISTS idx_evenements_statut ON evenements(statut);
CREATE INDEX IF NOT EXISTS idx_inscriptions_membre ON inscriptions(membre_id);
CREATE INDEX IF NOT EXISTS idx_inscriptions_evenement ON inscriptions(evenement_id);

-- Trigger pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_membres_updated_at BEFORE UPDATE ON membres
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_evenements_updated_at BEFORE UPDATE ON evenements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insertion de données de test
INSERT INTO membres (nom, email, role, telephone, statut) VALUES
('Jean Dupont', 'jean.dupont@email.com', 'president', '0612345678', 'actif'),
('Marie Martin', 'marie.martin@email.com', 'tresorier', '0623456789', 'actif'),
('Pierre Bernard', 'pierre.bernard@email.com', 'secretaire', '0634567890', 'actif'),
('Sophie Petit', 'sophie.petit@email.com', 'membre', '0645678901', 'actif')
ON CONFLICT (email) DO NOTHING;

INSERT INTO evenements (nom, description, date_evenement, lieu, type_evenement, statut, organisateur_id) VALUES
('Assemblée Générale', 'Assemblée générale annuelle pour discuter des projets', '2024-02-15', 'Salle principale', 'reunion', 'planifie', 1),
('Journée Bénévolat', 'Journée de bénévolat pour aider la communauté locale', '2024-03-20', 'Centre communautaire', 'benevolat', 'planifie', 1),
('Formation Secourisme', 'Formation de base en secourisme pour les membres', '2024-04-10', 'Salle de formation', 'formation', 'planifie', 2)
ON CONFLICT DO NOTHING;
