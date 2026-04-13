const jwt = require('jsonwebtoken');
const { query } = require('../database');

// Middleware d'authentification JWT avec multi-organisation
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      error: 'Token requis',
      code: 'TOKEN_MISSING'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Vérifier que l'utilisateur existe et est actif
    const userResult = await query(
      'SELECT u.*, o.name as organization_name, o.subscription_plan FROM users u JOIN organizations o ON u.organization_id = o.id WHERE u.id = $1 AND u.is_active = true',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ 
        error: 'Utilisateur non trouvé ou inactif',
        code: 'USER_NOT_FOUND'
      });
    }

    req.user = userResult.rows[0];
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expiré',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Token invalide',
        code: 'TOKEN_INVALID'
      });
    }

    console.error('Erreur authentification:', error);
    return res.status(500).json({ 
      error: 'Erreur serveur',
      code: 'SERVER_ERROR'
    });
  }
};

// Middleware de vérification des rôles
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Permissions insuffisantes',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: roles,
        current: req.user.role
      });
    }

    next();
  };
};

// Middleware de vérification de l'abonnement
const requireSubscription = (plans) => {
  const planHierarchy = {
    'free': 0,
    'basic': 1,
    'premium': 2,
    'professional': 3
  };

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise',
        code: 'AUTH_REQUIRED'
      });
    }

    const userPlanLevel = planHierarchy[req.user.subscription_plan] || 0;
    const requiredPlanLevel = Math.max(...plans.map(plan => planHierarchy[plan] || 0));

    if (userPlanLevel < requiredPlanLevel) {
      return res.status(403).json({ 
        error: 'Abonnement requis',
        code: 'SUBSCRIPTION_REQUIRED',
        current: req.user.subscription_plan,
        required: plans
      });
    }

    next();
  };
};

// Middleware de vérification d'appartenance à l'organisation
const requireOrganization = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentification requise',
      code: 'AUTH_REQUIRED'
    });
  }

  const { organizationId } = req.params;
  
  if (organizationId && req.user.organization_id !== organizationId) {
    return res.status(403).json({ 
      error: 'Accès non autorisé à cette organisation',
      code: 'ORGANIZATION_ACCESS_DENIED'
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  requireRole,
  requireSubscription,
  requireOrganization
};
