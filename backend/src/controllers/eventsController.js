const { query } = require('../database');

// Obtenir tous les événements de l'organisation
const getEvents = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, search } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE e.organization_id = $1';
    let queryParams = [req.user.organization_id];
    let paramCount = 1;

    if (status) {
      paramCount++;
      whereClause += ` AND e.status = $${paramCount}`;
      queryParams.push(status);
    }

    if (type) {
      paramCount++;
      whereClause += ` AND e.type = $${paramCount}`;
      queryParams.push(type);
    }

    if (search) {
      paramCount++;
      whereClause += ` AND (e.title ILIKE $${paramCount} OR e.description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
    }

    const eventsQuery = `
      SELECT e.*, 
             u.first_name || ' ' || u.last_name as organizer_name,
             p.title as project_title,
             COUNT(p.id) as participants_count
      FROM events e
      LEFT JOIN members u ON e.organizer_id = u.id
      LEFT JOIN projects p ON e.project_id = p.id
      LEFT JOIN participants pt ON e.id = pt.event_id
      ${whereClause}
      GROUP BY e.id, u.first_name, u.last_name, p.title
      ORDER BY e.event_date DESC, e.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(limit, offset);

    const eventsResult = await query(eventsQuery, queryParams);

    // Compter le total pour la pagination
    const countQuery = `
      SELECT COUNT(DISTINCT e.id) as total
      FROM events e
      ${whereClause.replace('GROUP BY e.id, u.first_name, u.last_name, p.title', '')}
    `;
    
    const countResult = await query(countQuery, queryParams.slice(0, paramCount));
    const total = parseInt(countResult.rows[0].total);

    res.json({
      events: eventsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Erreur récupération événements:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des événements',
      code: 'GET_EVENTS_ERROR'
    });
  }
};

// Obtenir un événement spécifique
const getEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const eventQuery = `
      SELECT e.*, 
             u.first_name || ' ' || u.last_name as organizer_name,
             u.email as organizer_email,
             p.title as project_title
      FROM events e
      LEFT JOIN members u ON e.organizer_id = u.id
      LEFT JOIN projects p ON e.project_id = p.id
      WHERE e.id = $1 AND e.organization_id = $2
    `;

    const eventResult = await query(eventQuery, [id, req.user.organization_id]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Événement non trouvé',
        code: 'EVENT_NOT_FOUND'
      });
    }

    // Récupérer les participants
    const participantsQuery = `
      SELECT p.*, 
             CASE 
               WHEN p.member_id IS NOT NULL THEN m.first_name || ' ' || m.last_name
               ELSE p.first_name || ' ' || p.last_name
             END as full_name
      FROM participants p
      LEFT JOIN members m ON p.member_id = m.id
      WHERE p.event_id = $1
      ORDER BY p.registration_date DESC
    `;

    const participantsResult = await query(participantsQuery, [id]);

    res.json({
      event: eventResult.rows[0],
      participants: participantsResult.rows
    });

  } catch (error) {
    console.error('Erreur récupération événement:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération de l\'événement',
      code: 'GET_EVENT_ERROR'
    });
  }
};

// Créer un événement
const createEvent = async (req, res) => {
  const {
    title,
    description,
    eventDate,
    eventTime,
    location,
    type,
    maxCapacity,
    projectId,
    registrationDeadline,
    requirements
  } = req.body;

  try {
    // Vérifier que le projet appartient à l'organisation
    if (projectId) {
      const projectCheck = await query(
        'SELECT id FROM projects WHERE id = $1 AND organization_id = $2',
        [projectId, req.user.organization_id]
      );

      if (projectCheck.rows.length === 0) {
        return res.status(400).json({
          error: 'Projet non trouvé ou n\'appartient pas à votre organisation',
          code: 'PROJECT_NOT_FOUND'
        });
      }
    }

    const eventQuery = `
      INSERT INTO events (
        organization_id, project_id, title, description, event_date, 
        event_time, location, type, max_capacity, organizer_id,
        registration_deadline, requirements
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
      ) RETURNING *
    `;

    const values = [
      req.user.organization_id,
      projectId || null,
      title,
      description,
      eventDate,
      eventTime || null,
      location,
      type || 'other',
      maxCapacity || null,
      req.user.id, // L'utilisateur connecté devient l'organisateur
      registrationDeadline || null,
      requirements || []
    ];

    const result = await query(eventQuery, values);

    res.status(201).json({
      message: 'Événement créé avec succès',
      event: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur création événement:', error);
    res.status(500).json({
      error: 'Erreur lors de la création de l\'événement',
      code: 'CREATE_EVENT_ERROR'
    });
  }
};

// Mettre à jour un événement
const updateEvent = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    eventDate,
    eventTime,
    location,
    type,
    status,
    maxCapacity,
    projectId,
    registrationDeadline,
    requirements
  } = req.body;

  try {
    // Vérifier que l'événement existe et appartient à l'organisation
    const checkQuery = 'SELECT * FROM events WHERE id = $1 AND organization_id = $2';
    const checkResult = await query(checkQuery, [id, req.user.organization_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Événement non trouvé',
        code: 'EVENT_NOT_FOUND'
      });
    }

    // Vérifier que le projet appartient à l'organisation si spécifié
    if (projectId) {
      const projectCheck = await query(
        'SELECT id FROM projects WHERE id = $1 AND organization_id = $2',
        [projectId, req.user.organization_id]
      );

      if (projectCheck.rows.length === 0) {
        return res.status(400).json({
          error: 'Projet non trouvé ou n\'appartient pas à votre organisation',
          code: 'PROJECT_NOT_FOUND'
        });
      }
    }

    const updateQuery = `
      UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        event_date = COALESCE($3, event_date),
        event_time = COALESCE($4, event_time),
        location = COALESCE($5, location),
        type = COALESCE($6, type),
        status = COALESCE($7, status),
        max_capacity = COALESCE($8, max_capacity),
        project_id = COALESCE($9, project_id),
        registration_deadline = COALESCE($10, registration_deadline),
        requirements = COALESCE($11, requirements),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $12 AND organization_id = $13
      RETURNING *
    `;

    const values = [
      title,
      description,
      eventDate,
      eventTime,
      location,
      type,
      status,
      maxCapacity,
      projectId,
      registrationDeadline,
      requirements,
      id,
      req.user.organization_id
    ];

    const result = await query(updateQuery, values);

    res.json({
      message: 'Événement mis à jour avec succès',
      event: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur mise à jour événement:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour de l\'événement',
      code: 'UPDATE_EVENT_ERROR'
    });
  }
};

// Supprimer un événement
const deleteEvent = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier que l'événement existe et appartient à l'organisation
    const checkQuery = 'SELECT * FROM events WHERE id = $1 AND organization_id = $2';
    const checkResult = await query(checkQuery, [id, req.user.organization_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Événement non trouvé',
        code: 'EVENT_NOT_FOUND'
      });
    }

    // Supprimer l'événement (les participants seront supprimés en cascade)
    await query('DELETE FROM events WHERE id = $1', [id]);

    res.json({
      message: 'Événement supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression événement:', error);
    res.status(500).json({
      error: 'Erreur lors de la suppression de l\'événement',
      code: 'DELETE_EVENT_ERROR'
    });
  }
};

// Inscrire un participant à un événement
const registerParticipant = async (req, res) => {
  const { id } = req.params;
  const {
    firstName,
    lastName,
    email,
    phone,
    memberId,
    notes
  } = req.body;

  try {
    // Vérifier que l'événement existe et appartient à l'organisation
    const eventCheck = await query(
      'SELECT * FROM events WHERE id = $1 AND organization_id = $2',
      [id, req.user.organization_id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({
        error: 'Événement non trouvé',
        code: 'EVENT_NOT_FOUND'
      });
    }

    const event = eventCheck.rows[0];

    // Vérifier que l'événement n'est pas plein
    if (event.max_capacity) {
      const participantsCount = await query(
        'SELECT COUNT(*) as count FROM participants WHERE event_id = $1 AND status != $2',
        [id, 'cancelled']
      );

      if (participantsCount.rows[0].count >= event.max_capacity) {
        return res.status(400).json({
          error: 'Événement complet',
          code: 'EVENT_FULL'
        });
      }
    }

    // Vérifier que la date limite d'inscription n'est pas dépassée
    if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
      return res.status(400).json({
        error: 'Date limite d\'inscription dépassée',
        code: 'REGISTRATION_DEADLINE_PASSED'
      });
    }

    // Vérifier si le participant est déjà inscrit
    const existingParticipant = await query(
      'SELECT * FROM participants WHERE event_id = $1 AND email = $2',
      [id, email]
    );

    if (existingParticipant.rows.length > 0) {
      return res.status(400).json({
        error: 'Participant déjà inscrit',
        code: 'ALREADY_REGISTERED'
      });
    }

    // Inscrire le participant
    const insertQuery = `
      INSERT INTO participants (
        event_id, member_id, first_name, last_name, email, phone, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await query(insertQuery, [
      id,
      memberId || null,
      firstName,
      lastName,
      email,
      phone,
      notes
    ]);

    res.status(201).json({
      message: 'Participant inscrit avec succès',
      participant: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur inscription participant:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'inscription du participant',
      code: 'REGISTER_PARTICIPANT_ERROR'
    });
  }
};

// Mettre à jour le statut d'un participant
const updateParticipantStatus = async (req, res) => {
  const { eventId, participantId } = req.params;
  const { status, notes } = req.body;

  try {
    // Vérifier que l'événement appartient à l'organisation
    const eventCheck = await query(
      'SELECT id FROM events WHERE id = $1 AND organization_id = $2',
      [eventId, req.user.organization_id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({
        error: 'Événement non trouvé',
        code: 'EVENT_NOT_FOUND'
      });
    }

    // Mettre à jour le statut du participant
    const updateQuery = `
      UPDATE participants SET
        status = COALESCE($1, status),
        notes = COALESCE($2, notes),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $3 AND event_id = $4
      RETURNING *
    `;

    const result = await query(updateQuery, [status, notes, participantId, eventId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Participant non trouvé',
        code: 'PARTICIPANT_NOT_FOUND'
      });
    }

    // Attribuer automatiquement des badges si le participant a assisté
    if (status === 'attended') {
      await awardAttendanceBadges(result.rows[0].id, req.user.organization_id);
    }

    res.json({
      message: 'Statut du participant mis à jour avec succès',
      participant: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur mise à jour statut participant:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour du statut du participant',
      code: 'UPDATE_PARTICIPANT_STATUS_ERROR'
    });
  }
};

// Fonction pour attribuer automatiquement des badges de participation
const awardAttendanceBadges = async (participantId, organizationId) => {
  try {
    // Récupérer les badges de participation automatiques
    const badgesQuery = `
      SELECT * FROM badges 
      WHERE organization_id = $1 AND type = 'participation' AND is_active = true
    `;
    
    const badgesResult = await query(badgesQuery, [organizationId]);
    
    for (const badge of badgesResult.rows) {
      // Vérifier les conditions du badge
      const requirements = badge.requirements || {};
      
      if (requirements.min_events === 1) {
        // Badge de première participation
        const existingBadge = await query(
          'SELECT * FROM participant_badges WHERE participant_id = $1 AND badge_id = $2',
          [participantId, badge.id]
        );

        if (existingBadge.rows.length === 0) {
          await query(
            'INSERT INTO participant_badges (participant_id, badge_id) VALUES ($1, $2)',
            [participantId, badge.id]
          );
        }
      }
    }
  } catch (error) {
    console.error('Erreur attribution badges:', error);
  }
};

module.exports = {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  registerParticipant,
  updateParticipantStatus
};
