const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { 
  getEvents, 
  getEvent, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  registerParticipant,
  updateParticipantStatus
} = require('../controllers/eventsController');
const { authenticateToken, requireRole, requireSubscription } = require('../middleware/auth');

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

// Routes pour les événements (tous les utilisateurs authentifiés)
router.get('/', authenticateToken, getEvents);

router.get('/:id', authenticateToken, getEvent);

router.post('/', authenticateToken, [
  body('title').trim().isLength({ min: 2 }).withMessage('Le titre doit contenir au moins 2 caractères'),
  body('description').trim().isLength({ min: 10 }).withMessage('La description doit contenir au moins 10 caractères'),
  body('eventDate').isISO8601().withMessage('Date d\'événement invalide'),
  body('eventTime').optional().matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure invalide (format HH:MM)'),
  body('location').trim().isLength({ min: 2 }).withMessage('Le lieu doit contenir au moins 2 caractères'),
  body('type').optional().isIn(['meeting', 'training', 'volunteer', 'fundraising', 'other']).withMessage('Type d\'événement invalide'),
  body('maxCapacity').optional().isInt({ min: 1 }).withMessage('La capacité maximale doit être un entier positif'),
  body('projectId').optional().isUUID().withMessage('ID de projet invalide'),
  body('registrationDeadline').optional().isISO8601().withMessage('Date limite d\'inscription invalide'),
  handleValidationErrors
], createEvent);

router.put('/:id', authenticateToken, [
  body('title').optional().trim().isLength({ min: 2 }).withMessage('Le titre doit contenir au moins 2 caractères'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('La description doit contenir au moins 10 caractères'),
  body('eventDate').optional().isISO8601().withMessage('Date d\'événement invalide'),
  body('eventTime').optional().matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Heure invalide (format HH:MM)'),
  body('location').optional().trim().isLength({ min: 2 }).withMessage('Le lieu doit contenir au moins 2 caractères'),
  body('type').optional().isIn(['meeting', 'training', 'volunteer', 'fundraising', 'other']).withMessage('Type d\'événement invalide'),
  body('status').optional().isIn(['planned', 'ongoing', 'completed', 'cancelled']).withMessage('Statut invalide'),
  body('maxCapacity').optional().isInt({ min: 1 }).withMessage('La capacité maximale doit être un entier positif'),
  body('projectId').optional().isUUID().withMessage('ID de projet invalide'),
  body('registrationDeadline').optional().isISO8601().withMessage('Date limite d\'inscription invalide'),
  handleValidationErrors
], updateEvent);

router.delete('/:id', authenticateToken, requireRole(['admin', 'manager']), deleteEvent);

// Routes pour les participants
router.post('/:id/participants', authenticateToken, [
  body('firstName').trim().isLength({ min: 2 }).withMessage('Le prénom doit contenir au moins 2 caractères'),
  body('lastName').trim().isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
  body('email').isEmail().withMessage('Email invalide'),
  body('phone').optional().isMobilePhone('fr-FR').withMessage('Numéro de téléphone invalide'),
  body('memberId').optional().isUUID().withMessage('ID de membre invalide'),
  handleValidationErrors
], registerParticipant);

router.put('/:eventId/participants/:participantId', authenticateToken, requireRole(['admin', 'manager']), [
  body('status').isIn(['registered', 'confirmed', 'cancelled', 'attended', 'absent']).withMessage('Statut invalide'),
  handleValidationErrors
], updateParticipantStatus);

module.exports = router;
