const { query } = require('../database');

// Obtenir tous les badges de l'organisation
const getBadges = async (req, res) => {
  try {
    const { type, active } = req.query;
    
    let whereClause = 'WHERE organization_id = $1';
    let queryParams = [req.user.organization_id];
    let paramCount = 1;

    if (type) {
      paramCount++;
      whereClause += ` AND type = $${paramCount}`;
      queryParams.push(type);
    }

    if (active !== undefined) {
      paramCount++;
      whereClause += ` AND is_active = $${paramCount}`;
      queryParams.push(active === 'true');
    }

    const badgesQuery = `
      SELECT b.*, 
             COUNT(pb.id) as awarded_count
      FROM badges b
      LEFT JOIN participant_badges pb ON b.id = pb.badge_id
      ${whereClause}
      GROUP BY b.id
      ORDER BY b.points_value DESC, b.created_at ASC
    `;

    const result = await query(badgesQuery, queryParams);

    res.json({
      badges: result.rows
    });

  } catch (error) {
    console.error('Erreur récupération badges:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des badges',
      code: 'GET_BADGES_ERROR'
    });
  }
};

// Créer un nouveau badge
const createBadge = async (req, res) => {
  const {
    name,
    description,
    type,
    iconUrl,
    color,
    pointsValue,
    requirements
  } = req.body;

  try {
    // Vérifier que le nom est unique dans l'organisation
    const existingBadge = await query(
      'SELECT id FROM badges WHERE organization_id = $1 AND name = $2',
      [req.user.organization_id, name]
    );

    if (existingBadge.rows.length > 0) {
      return res.status(400).json({
        error: 'Un badge avec ce nom existe déjà',
        code: 'BADGE_EXISTS'
      });
    }

    const insertQuery = `
      INSERT INTO badges (
        organization_id, name, description, type, icon_url, 
        color, points_value, requirements
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      req.user.organization_id,
      name,
      description,
      type || 'participation',
      iconUrl,
      color || '#3B82F6',
      pointsValue || 0,
      requirements || {}
    ];

    const result = await query(insertQuery, values);

    res.status(201).json({
      message: 'Badge créé avec succès',
      badge: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur création badge:', error);
    res.status(500).json({
      error: 'Erreur lors de la création du badge',
      code: 'CREATE_BADGE_ERROR'
    });
  }
};

// Mettre à jour un badge
const updateBadge = async (req, res) => {
  const { id } = req.params;
  const {
    name,
    description,
    type,
    iconUrl,
    color,
    pointsValue,
    requirements,
    isActive
  } = req.body;

  try {
    // Vérifier que le badge existe et appartient à l'organisation
    const checkQuery = 'SELECT * FROM badges WHERE id = $1 AND organization_id = $2';
    const checkResult = await query(checkQuery, [id, req.user.organization_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Badge non trouvé',
        code: 'BADGE_NOT_FOUND'
      });
    }

    // Vérifier que le nom est unique (si modifié)
    if (name && name !== checkResult.rows[0].name) {
      const existingBadge = await query(
        'SELECT id FROM badges WHERE organization_id = $1 AND name = $2 AND id != $3',
        [req.user.organization_id, name, id]
      );

      if (existingBadge.rows.length > 0) {
        return res.status(400).json({
          error: 'Un badge avec ce nom existe déjà',
          code: 'BADGE_EXISTS'
        });
      }
    }

    const updateQuery = `
      UPDATE badges SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        type = COALESCE($3, type),
        icon_url = COALESCE($4, icon_url),
        color = COALESCE($5, color),
        points_value = COALESCE($6, points_value),
        requirements = COALESCE($7, requirements),
        is_active = COALESCE($8, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $9 AND organization_id = $10
      RETURNING *
    `;

    const values = [
      name,
      description,
      type,
      iconUrl,
      color,
      pointsValue,
      requirements,
      isActive,
      id,
      req.user.organization_id
    ];

    const result = await query(updateQuery, values);

    res.json({
      message: 'Badge mis à jour avec succès',
      badge: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur mise à jour badge:', error);
    res.status(500).json({
      error: 'Erreur lors de la mise à jour du badge',
      code: 'UPDATE_BADGE_ERROR'
    });
  }
};

// Supprimer un badge
const deleteBadge = async (req, res) => {
  const { id } = req.params;

  try {
    // Vérifier que le badge existe et appartient à l'organisation
    const checkQuery = 'SELECT * FROM badges WHERE id = $1 AND organization_id = $2';
    const checkResult = await query(checkQuery, [id, req.user.organization_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Badge non trouvé',
        code: 'BADGE_NOT_FOUND'
      });
    }

    // Supprimer le badge (les affectations seront supprimées en cascade)
    await query('DELETE FROM badges WHERE id = $1', [id]);

    res.json({
      message: 'Badge supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression badge:', error);
    res.status(500).json({
      error: 'Erreur lors de la suppression du badge',
      code: 'DELETE_BADGE_ERROR'
    });
  }
};

// Obtenir les badges d'un participant
const getParticipantBadges = async (req, res) => {
  const { participantId } = req.params;

  try {
    const badgesQuery = `
      SELECT pb.*, b.name, b.description, b.type, b.icon_url, b.color, b.points_value,
             pb.awarded_at, pb.notes,
             u.first_name || ' ' || u.last_name as awarded_by_name
      FROM participant_badges pb
      JOIN badges b ON pb.badge_id = b.id
      LEFT JOIN users u ON pb.awarded_by = u.id
      WHERE pb.participant_id = $1 AND b.organization_id = $2
      ORDER BY pb.awarded_at DESC
    `;

    const result = await query(badgesQuery, [participantId, req.user.organization_id]);

    res.json({
      badges: result.rows
    });

  } catch (error) {
    console.error('Erreur récupération badges participant:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des badges du participant',
      code: 'GET_PARTICIPANT_BADGES_ERROR'
    });
  }
};

// Attribuer manuellement un badge à un participant
const awardBadge = async (req, res) => {
  const { participantId, badgeId } = req.params;
  const { notes } = req.body;

  try {
    // Vérifier que le participant existe
    const participantCheck = await query(`
      SELECT p.* FROM participants p
      JOIN events e ON p.event_id = e.id
      WHERE p.id = $1 AND e.organization_id = $2
    `, [participantId, req.user.organization_id]);

    if (participantCheck.rows.length === 0) {
      return res.status(404).json({
        error: 'Participant non trouvé',
        code: 'PARTICIPANT_NOT_FOUND'
      });
    }

    // Vérifier que le badge existe et appartient à l'organisation
    const badgeCheck = await query(
      'SELECT * FROM badges WHERE id = $1 AND organization_id = $2',
      [badgeId, req.user.organization_id]
    );

    if (badgeCheck.rows.length === 0) {
      return res.status(404).json({
        error: 'Badge non trouvé',
        code: 'BADGE_NOT_FOUND'
      });
    }

    // Vérifier si le participant a déjà ce badge
    const existingBadge = await query(
      'SELECT * FROM participant_badges WHERE participant_id = $1 AND badge_id = $2',
      [participantId, badgeId]
    );

    if (existingBadge.rows.length > 0) {
      return res.status(400).json({
        error: 'Le participant a déjà ce badge',
        code: 'BADGE_ALREADY_AWARDED'
      });
    }

    // Attribuer le badge
    const insertQuery = `
      INSERT INTO participant_badges (participant_id, badge_id, awarded_by, notes)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const result = await query(insertQuery, [participantId, badgeId, req.user.id, notes]);

    res.status(201).json({
      message: 'Badge attribué avec succès',
      badge: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur attribution badge:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'attribution du badge',
      code: 'AWARD_BADGE_ERROR'
    });
  }
};

// Révoquer un badge d'un participant
const revokeBadge = async (req, res) => {
  const { participantId, badgeId } = req.params;

  try {
    // Vérifier que l'affectation existe
    const checkQuery = `
      SELECT pb.* FROM participant_badges pb
      JOIN participants p ON pb.participant_id = p.id
      JOIN events e ON p.event_id = e.id
      JOIN badges b ON pb.badge_id = b.id
      WHERE pb.participant_id = $1 AND pb.badge_id = $2 
        AND e.organization_id = $3 AND b.organization_id = $3
    `;

    const checkResult = await query(checkQuery, [participantId, badgeId, req.user.organization_id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Affectation de badge non trouvée',
        code: 'BADGE_AWARD_NOT_FOUND'
      });
    }

    // Supprimer l'affectation
    await query('DELETE FROM participant_badges WHERE participant_id = $1 AND badge_id = $2', [participantId, badgeId]);

    res.json({
      message: 'Badge révoqué avec succès'
    });

  } catch (error) {
    console.error('Erreur révocation badge:', error);
    res.status(500).json({
      error: 'Erreur lors de la révocation du badge',
      code: 'REVOKE_BADGE_ERROR'
    });
  }
};

// Obtenir les statistiques des badges
const getBadgeStats = async (req, res) => {
  try {
    const statsQuery = `
      SELECT 
        COUNT(DISTINCT b.id) as total_badges,
        COUNT(DISTINCT pb.id) as total_awarded,
        COUNT(DISTINCT pb.participant_id) as participants_with_badges,
        AVG(b.points_value) as avg_points_value
      FROM badges b
      LEFT JOIN participant_badges pb ON b.id = pb.badge_id
      WHERE b.organization_id = $1
    `;

    const typeStatsQuery = `
      SELECT 
        b.type,
        COUNT(b.id) as total_badges,
        COUNT(pb.id) as total_awarded
      FROM badges b
      LEFT JOIN participant_badges pb ON b.id = pb.badge_id
      WHERE b.organization_id = $1
      GROUP BY b.type
    `;

    const topBadgesQuery = `
      SELECT 
        b.name,
        b.type,
        COUNT(pb.id) as awarded_count,
        b.points_value
      FROM badges b
      LEFT JOIN participant_badges pb ON b.id = pb.badge_id
      WHERE b.organization_id = $1
      GROUP BY b.id, b.name, b.type, b.points_value
      ORDER BY awarded_count DESC
      LIMIT 10
    `;

    const [stats, typeStats, topBadges] = await Promise.all([
      query(statsQuery, [req.user.organization_id]),
      query(typeStatsQuery, [req.user.organization_id]),
      query(topBadgesQuery, [req.user.organization_id])
    ]);

    res.json({
      overview: stats.rows[0],
      byType: typeStats.rows,
      topBadges: topBadges.rows
    });

  } catch (error) {
    console.error('Erreur statistiques badges:', error);
    res.status(500).json({
      error: 'Erreur lors de la récupération des statistiques',
      code: 'GET_BADGE_STATS_ERROR'
    });
  }
};

module.exports = {
  getBadges,
  createBadge,
  updateBadge,
  deleteBadge,
  getParticipantBadges,
  awardBadge,
  revokeBadge,
  getBadgeStats
};
