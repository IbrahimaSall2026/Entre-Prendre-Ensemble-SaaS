const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { 
  getBadges, 
  createBadge, 
  updateBadge, 
  deleteBadge,
  getParticipantBadges,
  awardBadge,
  revokeBadge,
  getBadgeStats
} = require('../controllers/badgesController');
const { authenticateToken, requireRole } = require('../middleware/auth');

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

// Routes pour les badges
router.get('/', authenticateToken, getBadges);

router.get('/stats', authenticateToken, getBadgeStats);

router.post('/', authenticateToken, requireRole(['admin', 'manager']), [
  body('name').trim().isLength({ min: 2 }).withMessage('Le nom du badge doit contenir au moins 2 caractères'),
  body('description').optional().trim().isLength({ min: 5 }).withMessage('La description doit contenir au moins 5 caractères'),
  body('type').optional().isIn(['participation', 'achievement', 'recognition', 'volunteer_hours', 'fundraising']).withMessage('Type de badge invalide'),
  body('iconUrl').optional().isURL().withMessage('URL d\'icône invalide'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Couleur invalide (format #RRGGBB)'),
  body('pointsValue').optional().isInt({ min: 0 }).withMessage('La valeur en points doit être un entier positif'),
  handleValidationErrors
], createBadge);

router.put('/:id', authenticateToken, requireRole(['admin', 'manager']), [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Le nom du badge doit contenir au moins 2 caractères'),
  body('description').optional().trim().isLength({ min: 5 }).withMessage('La description doit contenir au moins 5 caractères'),
  body('type').optional().isIn(['participation', 'achievement', 'recognition', 'volunteer_hours', 'fundraising']).withMessage('Type de badge invalide'),
  body('iconUrl').optional().isURL().withMessage('URL d\'icône invalide'),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i).withMessage('Couleur invalide (format #RRGGBB)'),
  body('pointsValue').optional().isInt({ min: 0 }).withMessage('La valeur en points doit être un entier positif'),
  body('isActive').optional().isBoolean().withMessage('Le statut actif doit être un booléen'),
  handleValidationErrors
], updateBadge);

router.delete('/:id', authenticateToken, requireRole(['admin', 'manager']), deleteBadge);

// Routes pour les affectations de badges
router.get('/participants/:participantId/badges', authenticateToken, getParticipantBadges);

router.post('/participants/:participantId/badges/:badgeId/award', authenticateToken, requireRole(['admin', 'manager']), [
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Les notes ne doivent pas dépasser 500 caractères'),
  handleValidationErrors
], awardBadge);

router.delete('/participants/:participantId/badges/:badgeId/revoke', authenticateToken, requireRole(['admin', 'manager']), revokeBadge);

module.exports = router;
