const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../database');

// Génération de token JWT
const generateToken = (userId, organizationId, role) => {
  return jwt.sign(
    { 
      userId, 
      organizationId, 
      role,
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Inscription (création d'organisation et premier utilisateur)
const register = async (req, res) => {
  const {
    organizationName,
    organizationEmail,
    organizationPhone,
    organizationAddress,
    organizationCity,
    organizationCountry,
    firstName,
    lastName,
    email,
    password,
    siret,
    rnaCode
  } = req.body;

  try {
    // Vérifier si l'organisation existe déjà
    const existingOrg = await query(
      'SELECT id FROM organizations WHERE email = $1',
      [organizationEmail]
    );

    if (existingOrg.rows.length > 0) {
      return res.status(400).json({
        error: 'Une organisation avec cet email existe déjà',
        code: 'ORGANIZATION_EXISTS'
      });
    }

    // Créer l'organisation
    const orgResult = await query(
      `INSERT INTO organizations (name, email, phone, address, city, country, siret, rna_code, subscription_plan, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'free', 'active')
       RETURNING *`,
      [organizationName, organizationEmail, organizationPhone, organizationAddress, organizationCity, organizationCountry, siret, rnaCode]
    );

    const organization = orgResult.rows[0];

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Créer le premier utilisateur (super admin)
    const userResult = await query(
      `INSERT INTO users (organization_id, email, password_hash, first_name, last_name, role, is_active)
       VALUES ($1, $2, $3, $4, $5, 'super_admin', true)
       RETURNING id, email, first_name, last_name, role, organization_id`,
      [organization.id, email, passwordHash, firstName, lastName]
    );

    const user = userResult.rows[0];

    // Générer le token
    const token = generateToken(user.id, user.organization_id, user.role);

    res.status(201).json({
      message: 'Organisation et utilisateur créés avec succès',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        organizationId: user.organization_id
      },
      organization: {
        id: organization.id,
        name: organization.name,
        email: organization.email,
        subscriptionPlan: organization.subscription_plan
      },
      token
    });

  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'inscription',
      code: 'REGISTRATION_ERROR'
    });
  }
};

// Connexion
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Rechercher l'utilisateur avec son organisation
    const result = await query(
      `SELECT u.*, o.name as organization_name, o.subscription_plan, o.status as organization_status
       FROM users u 
       JOIN organizations o ON u.organization_id = o.id 
       WHERE u.email = $1 AND u.is_active = true AND o.status = 'active'`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Email ou mot de passe incorrect',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const user = result.rows[0];

    // Vérifier le mot de passe
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Email ou mot de passe incorrect',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Mettre à jour last_login
    await query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // Générer le token
    const token = generateToken(user.id, user.organization_id, user.role);

    res.json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        organizationId: user.organization_id,
        organizationName: user.organization_name,
        subscriptionPlan: user.subscription_plan
      },
      token
    });

  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({
      error: 'Erreur lors de la connexion',
      code: 'LOGIN_ERROR'
    });
  }
};

// Obtenir le profil utilisateur
const getProfile = async (req, res) => {
  try {
    const result = await query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.role, u.phone, u.avatar_url, u.last_login,
              o.id as organization_id, o.name as organization_name, o.email as organization_email,
              o.subscription_plan, o.phone as organization_phone, o.address as organization_address,
              o.city as organization_city, o.country as organization_country
       FROM users u 
       JOIN organizations o ON u.organization_id = o.id 
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur profil:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération du profil',
      code: 'PROFILE_ERROR'
    });
  }
};

// Mettre à jour le profil
const updateProfile = async (req, res) => {
  const { firstName, lastName, phone, avatarUrl } = req.body;

  try {
    const result = await query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name), 
           last_name = COALESCE($2, last_name), 
           phone = COALESCE($3, phone), 
           avatar_url = COALESCE($4, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 
       RETURNING id, email, first_name, last_name, role, phone, avatar_url`,
      [firstName, lastName, phone, avatarUrl, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      message: 'Profil mis à jour avec succès',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour du profil',
      code: 'UPDATE_PROFILE_ERROR'
    });
  }
};

// Changer le mot de passe
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    // Récupérer le mot de passe actuel
    const result = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Utilisateur non trouvé',
        code: 'USER_NOT_FOUND'
      });
    }

    // Vérifier le mot de passe actuel
    const isValidPassword = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        error: 'Mot de passe actuel incorrect',
        code: 'INVALID_CURRENT_PASSWORD'
      });
    }

    // Hasher le nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    // Mettre à jour le mot de passe
    await query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, req.user.id]
    );

    res.json({
      message: 'Mot de passe changé avec succès'
    });

  } catch (error) {
    console.error('Erreur changement mot de passe:', error);
    res.status(500).json({
      error: 'Erreur lors du changement de mot de passe',
      code: 'CHANGE_PASSWORD_ERROR'
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};
