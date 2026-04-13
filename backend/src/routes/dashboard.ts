import express, { Request, Response } from 'express';

const router = express.Router();

router.get('/overview', (req: Request, res: Response) => {
  try {
    const { organization_id } = req.query;
    
    const mockData = {
      total_members: 156,
      active_projects: 12,
      total_donations: 45670,
      monthly_donations: 3450,
      volunteers_count: 89,
      beneficiaries_count: 1234,
      recent_activities: [
        { id: '1', type: 'donation', description: 'Nouveau don de 100€', date: '2024-01-15' },
        { id: '2', type: 'member', description: 'Nouveau membre inscrit', date: '2024-01-14' },
        { id: '3', type: 'project', description: 'Projet "Education pour tous" lancé', date: '2024-01-13' }
      ],
      donation_trend: [
        { month: 'Jan', amount: 3450 },
        { month: 'Fev', amount: 4200 },
        { month: 'Mar', amount: 3800 },
        { month: 'Avr', amount: 5100 }
      ]
    };
    
    res.json(mockData);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du tableau de bord' });
  }
});

router.get('/stats', (req: Request, res: Response) => {
  try {
    const { organization_id, period = 'month' } = req.query;
    
    const mockStats = {
      members_growth: 15.5,
      donations_growth: 23.2,
      projects_completion: 78.5,
      volunteer_retention: 85.2,
      top_projects: [
        { name: 'Education pour tous', donations: 12500, beneficiaries: 450 },
        { name: 'Eau potable', donations: 8900, beneficiaries: 320 },
        { name: 'Santé communautaire', donations: 6700, beneficiaries: 280 }
      ],
      member_demographics: {
        age_groups: {
          '18-25': 25,
          '26-35': 35,
          '36-45': 25,
          '46+': 15
        },
        skills: ['Bénévolat', 'Communication', 'Gestion', 'Informatique', 'Santé']
      }
    };
    
    res.json(mockStats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

export default router;
