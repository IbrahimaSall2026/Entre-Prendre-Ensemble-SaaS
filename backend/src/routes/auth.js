const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { 
  register, 
  login, 
  getProfile, 
  updateProfile, 
  changePassword 
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Erreurs de validation',
      details: errors.array()
    });
  }
  next();
};

// Routes publiques
router.post('/register', [
  body('organizationName').trim().isLength({ min: 2 }).withMessage('Le nom de l\'organisation doit contenir au moins 2 caractères'),
  body('organizationEmail').isEmail().withMessage('Email d\'organisation invalide'),
  body('organizationPhone').optional().isMobilePhone('fr-FR').withMessage('Numéro de téléphone invalide'),
  body('organizationAddress').trim().isLength({ min: 5 }).withMessage('L\'adresse doit contenir au moins 5 caractères'),
  body('organizationCity').trim().isLength({ min: 2 }).withMessage('La ville doit contenir au moins 2 caractères'),
  body('organizationCountry').trim().isLength({ min: 2 }).withMessage('Le pays doit contenir au moins 2 caractères'),
  body('firstName').trim().isLength({ min: 2 }).withMessage('Le prénom doit contenir au moins 2 caractères'),
  body('lastName').trim().isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  handleValidationErrors
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Le mot de passe est requis'),
  handleValidationErrors
], login);

// Routes protégées
router.get('/profile', authenticateToken, getProfile);

router.put('/profile', authenticateToken, [
  body('firstName').optional().trim().isLength({ min: 2 }).withMessage('Le prénom doit contenir au moins 2 caractères'),
  body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
  body('phone').optional().isMobilePhone('fr-FR').withMessage('Numéro de téléphone invalide'),
  body('avatarUrl').optional().isURL().withMessage('URL d\'avatar invalide'),
  handleValidationErrors
], updateProfile);

router.put('/change-password', authenticateToken, [
  body('currentPassword').notEmpty().withMessage('Le mot de passe actuel est requis'),
  body('newPassword').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères'),
  handleValidationErrors
], changePassword);

module.exports = router;
